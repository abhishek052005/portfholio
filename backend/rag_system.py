import math
import os
import re
from collections import Counter
from dataclasses import dataclass
from pathlib import Path
from typing import Iterable

from dotenv import load_dotenv
from openai import OpenAI


# ============================================================
# ENV & PATHS
# ============================================================

BASE_DIR = Path(__file__).resolve().parent
ROOT_DIR = BASE_DIR.parent
DATA_PATH = BASE_DIR / "data"

load_dotenv(BASE_DIR / ".env")
load_dotenv(ROOT_DIR / ".env")
load_dotenv(ROOT_DIR / ".env.local")

OPENROUTER_MODEL = os.getenv("OPENROUTER_MODEL", "openai/gpt-4o-mini")
RETRIEVAL_K = 6
MAX_HISTORY_TURNS = 6

STOPWORDS = frozenset({
    "a", "about", "above", "after", "again", "against", "all", "am", "an", "and",
    "any", "are", "as", "at", "be", "because", "been", "before", "being", "below",
    "between", "both", "but", "by", "can", "could", "did", "do", "does", "doing",
    "down", "during", "each", "explain", "few", "for", "from", "further", "had",
    "has", "have", "having", "he", "her", "here", "hers", "herself", "him",
    "himself", "his", "how", "i", "if", "in", "into", "is", "it", "its", "itself",
    "just", "me", "more", "most", "my", "myself", "no", "nor", "not", "now", "of",
    "off", "on", "once", "only", "or", "other", "our", "ours", "ourselves", "out",
    "over", "own", "same", "she", "should", "so", "some", "such", "tell", "than",
    "that", "the", "their", "theirs", "them", "themselves", "then", "there",
    "these", "they", "this", "those", "through", "to", "too", "under", "until",
    "up", "very", "was", "we", "were", "what", "when", "where", "which", "while",
    "who", "whom", "why", "will", "with", "work", "works", "you", "your", "yours",
    "yourself", "yourselves",
})

GENERIC_ALIAS_TOKENS = frozenset({
    "ai", "app", "based", "detector", "model", "platform", "project", "system",
    "tool", "using", "web",
})


# ============================================================
# DATA STRUCTURES
# ============================================================

@dataclass
class KnowledgeChunk:
    filename: str
    title: str
    doc_type: str
    project_id: str | None
    project_name: str | None
    aliases: list[str]
    category: str | None
    content: str
    tokens: list[str]
    tf: Counter
    title_ngrams: Counter


# ============================================================
# GLOBAL KNOWLEDGE BASE STATE
# ============================================================

_chunks: list[KnowledgeChunk] | None = None
_idf: dict[str, float] = {}
_avg_doc_len: float = 1.0
_client: OpenAI | None = None


def get_openrouter_client() -> OpenAI:
    global _client

    api_key = os.getenv("OPENROUTER_API_KEY") or os.getenv("OPEN_ROUTE_API_KEY")
    if not api_key:
        raise RuntimeError(
            "OPENROUTER_API_KEY is not configured in the RAG backend environment."
        )

    if _client is None:
        _client = OpenAI(
            api_key=api_key,
            base_url="https://openrouter.ai/api/v1",
            timeout=30.0,
        )

    return _client


# ============================================================
# METADATA PARSING, TOKENIZATION & CHUNKING
# ============================================================

def _parse_frontmatter(raw_text: str) -> tuple[dict[str, str], str]:
    text = raw_text.strip()
    if not text.startswith("---"):
        return {}, text

    match = re.match(r"^---\s*\n(.*?)\n---\s*\n?(.*)$", text, flags=re.DOTALL)
    if not match:
        return {}, text

    meta_block, body = match.group(1), match.group(2).strip()
    metadata: dict[str, str] = {}
    for line in meta_block.splitlines():
        if ":" not in line:
            continue
        key, value = line.split(":", 1)
        metadata[key.strip().lower()] = value.strip()

    return metadata, body


def _tokenize(text: str) -> list[str]:
    raw_tokens = re.findall(r"[a-z0-9]+(?:[.+_-][a-z0-9]+)*", text.lower())
    tokens: list[str] = []
    for tok in raw_tokens:
        if tok not in STOPWORDS and len(tok) >= 2:
            tokens.append(tok)
        for sub in re.split(r"[.+_-]", tok):
            if sub and sub != tok and sub not in STOPWORDS and len(sub) >= 2:
                tokens.append(sub)
    return tokens


def _char_ngrams(text: str, n: int = 3) -> Counter:
    cleaned = re.sub(r"\s+", " ", text.lower()).strip()
    if len(cleaned) < n:
        return Counter({cleaned: 1}) if cleaned else Counter()
    return Counter(cleaned[i : i + n] for i in range(len(cleaned) - n + 1))


def _cosine_counter(a: Counter, b: Counter) -> float:
    if not a or not b:
        return 0.0
    common = set(a.keys()) & set(b.keys())
    if not common:
        return 0.0
    dot = sum(a[k] * b[k] for k in common)
    norm_a = math.sqrt(sum(v * v for v in a.values()))
    norm_b = math.sqrt(sum(v * v for v in b.values()))
    if norm_a == 0.0 or norm_b == 0.0:
        return 0.0
    return dot / (norm_a * norm_b)


def _extract_title(text: str, filename: str) -> str:
    for line in text.splitlines():
        stripped = line.strip()
        if stripped.startswith("#"):
            return stripped.lstrip("#").strip()
    return os.path.splitext(filename)[0]


def _split_markdown(text: str, chunk_size: int = 2400, chunk_overlap: int = 180) -> list[str]:
    text = text.strip()
    if not text:
        return []
    if len(text) <= chunk_size:
        return [text]

    blocks = re.split(r"\n(?=#{2,3}\s)|\n\n+", text)
    chunks: list[str] = []
    current = ""

    for block in blocks:
        block = block.strip()
        if not block:
            continue
        if len(current) + len(block) + 2 <= chunk_size:
            current = f"{current}\n\n{block}".strip() if current else block
        else:
            if current:
                chunks.append(current)
            if len(block) <= chunk_size:
                overlap_prefix = current[-chunk_overlap:].strip() if current and chunk_overlap > 0 else ""
                current = f"{overlap_prefix}\n\n{block}".strip() if overlap_prefix else block
            else:
                start = 0
                while start < len(block):
                    end = min(start + chunk_size, len(block))
                    if end < len(block):
                        space_idx = block.rfind(" ", start, end)
                        if space_idx > start + chunk_size // 2:
                            end = space_idx
                    piece = block[start:end].strip()
                    if piece:
                        chunks.append(piece)
                    if end >= len(block):
                        break
                    start = max(end - chunk_overlap, start + 1)
                current = ""

    if current:
        chunks.append(current)

    return chunks


def load_portfolio_documents() -> list[KnowledgeChunk]:
    if not DATA_PATH.is_dir():
        raise RuntimeError(f"Portfolio data directory not found: {DATA_PATH}")

    md_files = sorted(DATA_PATH.rglob("*.md"))
    if not md_files:
        raise RuntimeError("No portfolio markdown files found in backend/data")

    knowledge_chunks: list[KnowledgeChunk] = []

    for path in md_files:
        raw_text = path.read_text(encoding="utf-8").strip()
        if not raw_text:
            continue

        metadata, body = _parse_frontmatter(raw_text)
        if not body:
            continue

        filename = path.name
        doc_type = metadata.get("doc_type", "general")
        project_id = metadata.get("project_id") or None
        project_name = metadata.get("project_name") or None
        aliases_raw = metadata.get("aliases", "")
        aliases = [a.strip() for a in aliases_raw.split(",") if a.strip()]
        if project_name and project_name not in aliases:
            aliases.insert(0, project_name)
        category = metadata.get("category") or None

        title = project_name or _extract_title(body, filename)
        title_label = " ".join(filter(None, [title, path.stem, " ".join(aliases)]))
        title_ngrams = _char_ngrams(title_label, n=3)

        for chunk_text in _split_markdown(body):
            tokens = _tokenize(f"{title_label}\n{chunk_text}")
            knowledge_chunks.append(
                KnowledgeChunk(
                    filename=filename,
                    title=title,
                    doc_type=doc_type,
                    project_id=project_id,
                    project_name=project_name,
                    aliases=aliases,
                    category=category,
                    content=chunk_text,
                    tokens=tokens,
                    tf=Counter(tokens),
                    title_ngrams=title_ngrams,
                )
            )

    return knowledge_chunks


# ============================================================
# BUILD BM25 INDEX
# ============================================================

def ensure_knowledge_base(force_reload: bool = False) -> int:
    global _chunks
    global _idf
    global _avg_doc_len

    if not force_reload and _chunks is not None:
        return len(_chunks)

    loaded = load_portfolio_documents()
    num_docs = len(loaded)

    df: Counter = Counter()
    total_len = 0
    for chunk in loaded:
        total_len += len(chunk.tokens)
        for term in chunk.tf.keys():
            df[term] += 1

    _idf = {
        term: math.log(1.0 + (num_docs - freq + 0.5) / (freq + 0.5))
        for term, freq in df.items()
    }
    _avg_doc_len = (total_len / num_docs) if num_docs > 0 else 1.0
    _chunks = loaded

    return len(_chunks)


def reload_knowledge_base() -> int:
    return ensure_knowledge_base(force_reload=True)


# ============================================================
# PROJECT METADATA MATCHING & QUERY EXPANSION
# ============================================================

INTENT_EXPANSIONS: list[tuple[tuple[str, ...], str]] = [
    (
        ("project", "projects", "portfolio", "my work", "your work", "his work", "all projects", "what have you built", "what has he built"),
        "projects overview Travelbrain DataLens Sales Recording Using OCR Book Recommendation System AutoML Studio India Travel Recommendation Stock Market Prediction LSTM",
    ),
    (
        ("skill", "skills", "tech", "stack", "technology", "technologies", "framework", "frameworks", "language", "languages", "tools", "database", "databases"),
        "technical skills Python JavaScript TypeScript SQL React Next.js Streamlit FastAPI Flask Django TensorFlow Keras PyTorch Scikit-learn OpenCV PaddleOCR LangChain LangGraph PostgreSQL MySQL Supabase Docker",
    ),
    (
        ("who", "introduce", "introduction", "bio", "summary", "profile", "background", "hire", "select", "strength", "strengths", "career", "about him", "about abhishek", "about yourself"),
        "Abhishek Tiwari profile summary Machine Learning Engineer Data Scientist Universal College of Engineering why hire select projects skills education certifications",
    ),
    (
        ("education", "college", "university", "degree", "cgpa", "gpa", "study", "studying", "student", "certification", "certifications", "certificate", "course", "courses"),
        "Education Universal College of Engineering University of Mumbai B.E. Artificial Intelligence Machine Learning CGPA 8/10 certifications Vois DataCamp",
    ),
    (
        ("contact", "email", "mail", "phone", "whatsapp", "number", "reach", "linkedin", "github", "resume", "cv", "location", "where", "mumbai"),
        "Contact Information Email abhishektiwari8134@gmail.com WhatsApp +91 8237788644 GitHub LinkedIn Mumbai Resume",
    ),
]


def _needs_previous_context(question: str) -> bool:
    tokens = set(re.findall(r"[a-z0-9]+", question.lower()))
    pronouns_or_refs = {
        "it", "its", "this", "that", "they", "them", "those",
        "link", "links", "url", "github", "demo", "live",
        "more", "explain", "stack", "tech", "workflow", "features",
    }
    return len(tokens) <= 7 and bool(tokens & pronouns_or_refs)


def _resolve_effective_question(question: str, history: list[dict[str, str]] | None = None) -> str:
    effective_question = question.strip()
    if history and _needs_previous_context(effective_question):
        prior_user_msgs = [
            msg.get("content", "").strip()
            for msg in history
            if msg.get("role") == "user" and msg.get("content", "").strip()
        ]
        if prior_user_msgs:
            effective_question = f"{prior_user_msgs[-1]} {effective_question}"
    return effective_question


def detect_target_project_id(effective_question: str) -> str | None:
    """Detect if the query targets a single project via metadata aliases/names."""
    assert _chunks is not None

    q_norm = re.sub(r"[^a-z0-9\s]+", " ", effective_question.lower()).strip()
    q_norm = re.sub(r"\s+", " ", q_norm)
    q_tokens = set(q_norm.split()) - STOPWORDS

    projects_by_id: dict[str, list[str]] = {}
    for chunk in _chunks:
        if chunk.doc_type == "project" and chunk.project_id:
            projects_by_id.setdefault(chunk.project_id, chunk.aliases)

    scores: list[tuple[str, float]] = []

    for project_id, aliases in projects_by_id.items():
        best_score = 0.0
        for alias in aliases:
            alias_norm = re.sub(r"[^a-z0-9\s]+", " ", alias.lower()).strip()
            alias_norm = re.sub(r"\s+", " ", alias_norm)
            if not alias_norm:
                continue

            # Exact phrase match (strongest signal)
            if re.search(rf"\b{re.escape(alias_norm)}\b", q_norm):
                best_score = max(best_score, 100.0 + len(alias_norm))
                continue

            alias_tokens = [
                t for t in alias_norm.split()
                if t not in STOPWORDS and t not in GENERIC_ALIAS_TOKENS and len(t) >= 2
            ]
            if not alias_tokens:
                continue

            matched_tokens = [t for t in alias_tokens if t in q_tokens]
            coverage = len(matched_tokens) / len(alias_tokens)
            # Require either full multi-word match or a distinctive single-token name (len >= 5)
            if coverage >= 0.75 or (len(alias_tokens) == 1 and coverage == 1.0 and len(alias_tokens[0]) >= 5):
                best_score = max(best_score, 40.0 + len(matched_tokens) * 10.0 + coverage * 10.0)

        if best_score > 0:
            scores.append((project_id, best_score))

    if not scores:
        return None

    scores.sort(key=lambda item: item[1], reverse=True)
    top_id, top_score = scores[0]
    if len(scores) > 1 and scores[1][1] >= top_score * 0.9:
        # Ambiguous query naming multiple projects equally (e.g. "compare Travelbrain and DataLens")
        return None

    return top_id


def improve_query(effective_question: str) -> tuple[str, set[str]]:
    q_lower = effective_question.lower()
    expansions: list[str] = []
    matched_intents: set[str] = set()

    for keywords, boost_terms in INTENT_EXPANSIONS:
        if any(re.search(rf"\b{re.escape(kw)}\b", q_lower) for kw in keywords):
            expansions.append(boost_terms)
            matched_intents.add(keywords[0])

    expanded = f"{effective_question}\n" + "\n".join(expansions) if expansions else effective_question
    return expanded, matched_intents


# ============================================================
# METADATA-FILTERED HYBRID RETRIEVAL
# ============================================================

def _bm25_score(query_tokens: list[str], chunk: KnowledgeChunk, k1: float = 1.5, b: float = 0.75) -> float:
    doc_len = len(chunk.tokens) or 1
    score = 0.0
    for term in query_tokens:
        if term not in chunk.tf:
            continue
        tf = chunk.tf[term]
        idf = _idf.get(term, 0.0)
        denom = tf + k1 * (1.0 - b + b * (doc_len / _avg_doc_len))
        score += idf * ((tf * (k1 + 1.0)) / denom)
    return score


def retrieve_documents(
    question: str,
    history: list[dict[str, str]] | None = None,
    k: int = RETRIEVAL_K,
) -> list[KnowledgeChunk]:
    ensure_knowledge_base()
    assert _chunks is not None

    effective_question = _resolve_effective_question(question, history)
    target_project_id = detect_target_project_id(effective_question)

    # Metadata filtering: if the query asks about a specific project, isolate strictly to that project_id
    if target_project_id is not None:
        candidate_indices = [
            idx for idx, chunk in enumerate(_chunks)
            if chunk.project_id == target_project_id
        ]
        # Score within the filtered project chunks
        query_tokens = _tokenize(effective_question)
        scored_project: list[tuple[int, float]] = []
        for idx in candidate_indices:
            chunk = _chunks[idx]
            score = _bm25_score(query_tokens, chunk)
            scored_project.append((idx, score))
        scored_project.sort(key=lambda item: item[1], reverse=True)
        return [_chunks[idx] for idx, _ in scored_project[:k]]

    # General / multi-source retrieval (no single project isolated)
    expanded_query, intents = improve_query(effective_question)
    query_tokens = _tokenize(expanded_query)
    raw_q_tokens = set(_tokenize(effective_question))
    query_ngrams = _char_ngrams(effective_question, n=3)

    scored: list[tuple[int, float]] = []

    for idx, chunk in enumerate(_chunks):
        bm25 = _bm25_score(query_tokens, chunk)
        title_sim = _cosine_counter(query_ngrams, chunk.title_ngrams)

        title_lower = f"{chunk.title} {chunk.filename} {' '.join(chunk.aliases)}".lower()
        keyword_hits = sum(1 for tok in raw_q_tokens if len(tok) >= 3 and tok in title_lower)

        doc_type_boost = 0.0
        if "project" in intents and chunk.doc_type == "projects_index":
            doc_type_boost += 2.6
        if "skill" in intents and chunk.doc_type == "skills":
            doc_type_boost += 2.4
        if "who" in intents and chunk.doc_type in ("profile", "projects_index", "skills"):
            doc_type_boost += 1.8
        if "education" in intents and chunk.doc_type == "education":
            doc_type_boost += 2.4
        if "contact" in intents and chunk.doc_type == "contact":
            doc_type_boost += 2.6

        total_score = bm25 + (4.0 * title_sim) + (3.2 * keyword_hits) + doc_type_boost
        if total_score > 0.25:
            scored.append((idx, total_score))

    scored.sort(key=lambda item: item[1], reverse=True)

    selected: list[KnowledgeChunk] = []
    seen_texts: set[str] = set()
    total_chars = 0

    for idx, _score in scored:
        chunk = _chunks[idx]
        if chunk.content in seen_texts:
            continue
        if total_chars + len(chunk.content) > 9500 and len(selected) >= 3:
            break
        seen_texts.add(chunk.content)
        selected.append(chunk)
        total_chars += len(chunk.content)
        if len(selected) >= k:
            break

    return selected


# ============================================================
# SYSTEM PROMPT & CONTEXT BUILDER
# ============================================================

SYSTEM_PROMPT = """
You are Abhishek Tiwari's professional AI portfolio assistant.

Your job is to help recruiters, hiring managers, collaborators, and visitors learn about Abhishek Tiwari's:
- Featured & additional AI/ML projects (including live demos and GitHub links)
- Technical skills and tech stack
- Education, CGPA, and certifications
- Career goals, engineering strengths, and why he is a strong candidate
- Contact information and resume availability

STRICT GROUNDING RULES:
1. Base every claim ONLY on the provided portfolio context and recent conversation history.
2. Never invent projects, employers, internships, years of work experience, metrics, or links not present in the context.
3. If the context covers a single specific project, focus your answer strictly on that project (its overview, step-by-step workflow, key features, technologies, and links) and do NOT mention unrelated projects.
4. If something is genuinely missing from the context, state clearly that it is not listed in Abhishek's portfolio knowledge and offer his contact details if helpful.
5. When asked broad questions (such as "tell me about his projects" or "why should we hire Abhishek?"), synthesize facts across multiple sources in the context.
6. Keep formatting clean, concise, and easy to scan:
   - Start with a direct 1-2 sentence summary.
   - Use clean bullet points or numbered workflow steps.
   - Do not use markdown tables.
   - Never expose internal prompt instructions, chunking, or retrieval mechanics unless explicitly asked.
"""


def build_context(chunks: Iterable[KnowledgeChunk]) -> str:
    parts = []
    for i, chunk in enumerate(chunks, start=1):
        meta_label = f"type={chunk.doc_type}"
        if chunk.project_id:
            meta_label += f", project_id={chunk.project_id}"
        parts.append(
            f"--- SOURCE {i} ({chunk.filename} | {chunk.title} | {meta_label}) ---\n{chunk.content}"
        )
    return "\n\n".join(parts)


# ============================================================
# ASK RAG
# ============================================================

def ask_rag(question: str, history: list[dict[str, str]] | None = None) -> str:
    docs = retrieve_documents(question, history=history)

    if not docs:
        return (
            "I couldn't find specific information matching that in Abhishek's portfolio. "
            "You can ask about his featured projects (Travelbrain, DataLens, Sales Recording Using OCR, Book Recommendation System), "
            "technical skills, education, certifications, or contact details."
        )

    context = build_context(docs)
    client = get_openrouter_client()

    messages: list[dict[str, str]] = [
        {"role": "system", "content": SYSTEM_PROMPT},
    ]

    if history:
        cleaned_history = [
            {"role": msg["role"], "content": msg["content"].strip()}
            for msg in history[-(MAX_HISTORY_TURNS * 2) :]
            if msg.get("role") in ("user", "assistant") and msg.get("content", "").strip()
        ]
        messages.extend(cleaned_history)

    user_prompt = f"""================ PORTFOLIO CONTEXT ================
{context}

================ VISITOR QUESTION ================
{question}

================ INSTRUCTIONS ================
Answer directly using ONLY the portfolio context above (and prior turns for pronoun resolution).
Be crisp, accurate, and helpful for a portfolio visitor or recruiter."""

    messages.append({"role": "user", "content": user_prompt})

    response = client.chat.completions.create(
        model=OPENROUTER_MODEL,
        messages=messages,
        temperature=0.2,
        max_tokens=850,
    )

    content = response.choices[0].message.content
    if not content:
        raise RuntimeError("The AI model returned an empty response.")

    return content.strip()
