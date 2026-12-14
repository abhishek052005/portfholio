import fs from "node:fs";
import path from "node:path";

type HistoryItem = {
  role: "user" | "assistant";
  content: string;
};

type KnowledgeDoc = {
  filename: string;
  title: string;
  docType: string;
  projectId: string | null;
  projectName: string | null;
  aliases: string[];
  content: string;
  tokens: string[];
  tf: Map<string, number>;
};

const STOPWORDS = new Set([
  "a", "about", "all", "am", "an", "and", "any", "are", "as", "at", "be",
  "been", "by", "can", "could", "did", "do", "does", "explain", "for",
  "from", "had", "has", "have", "he", "her", "here", "him", "his", "how",
  "i", "if", "in", "into", "is", "it", "its", "just", "me", "more", "most",
  "my", "no", "not", "of", "on", "or", "our", "out", "over", "she", "should",
  "so", "some", "such", "tell", "than", "that", "the", "their", "them",
  "then", "there", "these", "they", "this", "those", "to", "too", "up",
  "very", "was", "we", "were", "what", "when", "where", "which", "who",
  "why", "will", "with", "work", "works", "you", "your",
]);

const GENERIC_ALIAS_TOKENS = new Set([
  "ai", "app", "based", "detector", "model", "platform", "project", "system",
  "tool", "using", "web",
]);

const INTENT_RULES: Array<{ keywords: string[]; boostDocTypes: string[]; extraTerms: string }> = [
  {
    keywords: [
      "project", "projects", "portfolio", "my work", "your work",
      "his work", "all projects", "what have you built", "what has he built",
    ],
    boostDocTypes: ["projects_index"],
    extraTerms: "projects travelbrain datalens ocr book recommendation automl",
  },
  {
    keywords: ["skill", "skills", "tech", "stack", "technology", "technologies", "framework", "language", "tools", "database"],
    boostDocTypes: ["skills"],
    extraTerms: "python machine learning deep learning langchain langgraph fastapi",
  },
  {
    keywords: ["who", "introduce", "bio", "summary", "profile", "hire", "select", "strengths", "about him", "about abhishek", "about yourself"],
    boostDocTypes: ["profile", "education"],
    extraTerms: "abhishek tiwari profile summary machine learning engineer",
  },
  {
    keywords: ["education", "college", "university", "degree", "cgpa", "gpa", "certification", "certifications", "certificate"],
    boostDocTypes: ["education"],
    extraTerms: "universal college engineering university mumbai cgpa certifications",
  },
  {
    keywords: ["contact", "email", "mail", "phone", "whatsapp", "linkedin", "github", "resume", "cv", "location", "mumbai"],
    boostDocTypes: ["contact"],
    extraTerms: "email whatsapp linkedin github mumbai resume",
  },
];

let cachedDocs: KnowledgeDoc[] | null = null;
let cachedIdf: Map<string, number> | null = null;
let cachedAvgLen = 1;

function parseFrontmatter(rawText: string): { metadata: Record<string, string>; body: string } {
  const trimmed = rawText.trim();
  if (!trimmed.startsWith("---")) {
    return { metadata: {}, body: trimmed };
  }

  const match = trimmed.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*\r?\n?([\s\S]*)$/);
  if (!match) {
    return { metadata: {}, body: trimmed };
  }

  const metadata: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const colonIdx = line.indexOf(":");
    if (colonIdx === -1) continue;
    const key = line.slice(0, colonIdx).trim().toLowerCase();
    const val = line.slice(colonIdx + 1).trim();
    metadata[key] = val;
  }

  return { metadata, body: match[2].trim() };
}

function tokenize(text: string): string[] {
  const matches = text.toLowerCase().match(/[a-z0-9]+(?:[.+_-][a-z0-9]+)*/g) ?? [];
  const tokens: string[] = [];
  for (const tok of matches) {
    if (tok.length >= 2 && !STOPWORDS.has(tok)) {
      tokens.push(tok);
    }
    for (const sub of tok.split(/[.+_-]/)) {
      if (sub && sub !== tok && sub.length >= 2 && !STOPWORDS.has(sub)) {
        tokens.push(sub);
      }
    }
  }
  return tokens;
}

function extractTitle(markdown: string, filename: string): string {
  for (const line of markdown.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (trimmed.startsWith("#")) {
      return trimmed.replace(/^#+\s*/, "").trim();
    }
  }
  return filename.replace(/\.md$/i, "");
}

function loadKnowledgeBase(): {
  docs: KnowledgeDoc[];
  idf: Map<string, number>;
  avgLen: number;
} {
  if (cachedDocs && cachedIdf) {
    return { docs: cachedDocs, idf: cachedIdf, avgLen: cachedAvgLen };
  }

  const dataDir = path.join(process.cwd(), "backend", "data");
  if (!fs.existsSync(dataDir)) {
    return { docs: [], idf: new Map(), avgLen: 1 };
  }

  const files = fs
    .readdirSync(dataDir)
    .filter((file) => file.endsWith(".md"))
    .sort();

  const docs: KnowledgeDoc[] = [];
  const df = new Map<string, number>();
  let totalTokens = 0;

  for (const file of files) {
    const raw = fs.readFileSync(path.join(dataDir, file), "utf-8").trim();
    if (!raw) continue;

    const { metadata, body } = parseFrontmatter(raw);
    if (!body) continue;

    const docType = metadata.doc_type ?? "general";
    const projectId = metadata.project_id || null;
    const projectName = metadata.project_name || null;
    const aliases = (metadata.aliases ?? "")
      .split(",")
      .map((a) => a.trim())
      .filter(Boolean);
    if (projectName && !aliases.includes(projectName)) {
      aliases.unshift(projectName);
    }

    const title = projectName ?? extractTitle(body, file);
    const titleLabel = [title, file.replace(/\.md$/i, ""), ...aliases].join(" ");
    const tokens = tokenize(`${titleLabel}\n${body}`);

    const tf = new Map<string, number>();
    for (const t of tokens) {
      tf.set(t, (tf.get(t) ?? 0) + 1);
    }
    for (const term of tf.keys()) {
      df.set(term, (df.get(term) ?? 0) + 1);
    }
    totalTokens += tokens.length;

    docs.push({
      filename: file,
      title,
      docType,
      projectId,
      projectName,
      aliases,
      content: body,
      tokens,
      tf,
    });
  }

  const idf = new Map<string, number>();
  const n = docs.length || 1;
  for (const [term, freq] of df.entries()) {
    idf.set(term, Math.log(1 + (n - freq + 0.5) / (freq + 0.5)));
  }

  cachedDocs = docs;
  cachedIdf = idf;
  cachedAvgLen = docs.length > 0 ? totalTokens / docs.length : 1;

  return { docs, idf, avgLen: cachedAvgLen };
}

function needsPreviousContext(question: string): boolean {
  const words = question.toLowerCase().match(/[a-z0-9]+/g) ?? [];
  const refs = new Set([
    "it", "its", "this", "that", "they", "them", "those",
    "link", "links", "url", "github", "demo", "live",
    "more", "explain", "stack", "tech", "workflow", "features",
  ]);
  return words.length <= 7 && words.some((w) => refs.has(w));
}

function detectTargetProjectId(effectiveQuestion: string, docs: KnowledgeDoc[]): string | null {
  const qNorm = effectiveQuestion
    .toLowerCase()
    .replace(/[^a-z0-9\s]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const qTokens = new Set(qNorm.split(" ").filter((t) => t && !STOPWORDS.has(t)));

  const scores: Array<{ projectId: string; score: number }> = [];

  for (const doc of docs) {
    if (doc.docType !== "project" || !doc.projectId) continue;
    let bestScore = 0;

    for (const alias of doc.aliases) {
      const aliasNorm = alias
        .toLowerCase()
        .replace(/[^a-z0-9\s]+/g, " ")
        .replace(/\s+/g, " ")
        .trim();
      if (!aliasNorm) continue;

      const phraseRegex = new RegExp(`\\b${aliasNorm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`);
      if (phraseRegex.test(qNorm)) {
        bestScore = Math.max(bestScore, 100 + aliasNorm.length);
        continue;
      }

      const aliasTokens = aliasNorm
        .split(" ")
        .filter((t) => t.length >= 2 && !STOPWORDS.has(t) && !GENERIC_ALIAS_TOKENS.has(t));
      if (aliasTokens.length === 0) continue;

      const matchedCount = aliasTokens.filter((t) => qTokens.has(t)).length;
      const coverage = matchedCount / aliasTokens.length;
      if (coverage >= 0.75 || (aliasTokens.length === 1 && coverage === 1 && aliasTokens[0].length >= 5)) {
        bestScore = Math.max(bestScore, 40 + matchedCount * 10 + coverage * 10);
      }
    }

    if (bestScore > 0) {
      scores.push({ projectId: doc.projectId, score: bestScore });
    }
  }

  if (scores.length === 0) return null;
  scores.sort((a, b) => b.score - a.score);

  if (scores.length > 1 && scores[1].score >= scores[0].score * 0.9) {
    return null;
  }
  return scores[0].projectId;
}

function formatMarkdownForChat(markdown: string): string {
  const lines = markdown.split(/\r?\n/);
  const out: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      out.push("");
      continue;
    }
    if (trimmed.startsWith("# ")) {
      out.push(`**${trimmed.slice(2).trim()}**`);
      continue;
    }
    if (trimmed.startsWith("## ")) {
      out.push(`**${trimmed.slice(3).trim()}**`);
      continue;
    }
    if (trimmed.startsWith("### ")) {
      out.push(`**${trimmed.slice(4).trim()}**`);
      continue;
    }
    out.push(trimmed);
  }

  return out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

export function answerFromLocalKnowledgeBase(
  question: string,
  history: HistoryItem[] = [],
): string {
  const { docs, idf, avgLen } = loadKnowledgeBase();
  if (docs.length === 0) {
    return "Portfolio knowledge data could not be found right now.";
  }

  let effectiveQuestion = question.trim();
  const isFollowUp = history.length > 0 && needsPreviousContext(effectiveQuestion);
  if (isFollowUp) {
    const lastUser = [...history].reverse().find((h) => h.role === "user");
    if (lastUser) {
      effectiveQuestion = `${lastUser.content} ${effectiveQuestion}`;
    }
  }

  // Metadata filtering: isolate strictly to target project_id when a specific project is asked
  const targetProjectId = detectTargetProjectId(effectiveQuestion, docs);
  if (targetProjectId) {
    const projectDoc = docs.find((d) => d.projectId === targetProjectId);
    if (projectDoc) {
      return formatMarkdownForChat(projectDoc.content);
    }
  }

  const qLower = effectiveQuestion.toLowerCase();
  const boostDocTypes = new Set<string>();
  const extraParts: string[] = [];

  for (const rule of INTENT_RULES) {
    if (isFollowUp && rule.boostDocTypes.includes("contact")) {
      continue;
    }
    const matched = rule.keywords.some((kw) =>
      new RegExp(`\\b${kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(qLower),
    );
    if (matched) {
      rule.boostDocTypes.forEach((dt) => boostDocTypes.add(dt));
      extraParts.push(rule.extraTerms);
    }
  }

  const rawTokens = Array.from(new Set(tokenize(effectiveQuestion)));
  const expandedTokens = tokenize(`${effectiveQuestion} ${extraParts.join(" ")}`);

  const k1 = 1.5;
  const b = 0.75;

  const ranked = docs
    .map((doc) => {
      const docLen = doc.tokens.length || 1;
      let score = 0;

      for (const term of expandedTokens) {
        const tf = doc.tf.get(term);
        if (!tf) continue;
        const termIdf = idf.get(term) ?? 0;
        const denom = tf + k1 * (1 - b + b * (docLen / avgLen));
        score += termIdf * ((tf * (k1 + 1)) / denom);
      }

      const titleAndFile = `${doc.title} ${doc.filename} ${doc.aliases.join(" ")}`.toLowerCase();
      const titleHits = rawTokens.filter((t) => t.length >= 3 && titleAndFile.includes(t)).length;
      score += titleHits * 4.5;

      if (boostDocTypes.has(doc.docType)) {
        score += doc.docType === "projects_index" ? 5.0 : 2.6;
      }

      return { doc, score };
    })
    .filter((entry) => entry.score > 0.3)
    .sort((a, b) => b.score - a.score);

  if (ranked.length === 0) {
    return (
      "I couldn't find specific information matching that in Abhishek's portfolio.\n\n" +
      "Try asking about his featured projects (**Travelbrain**, **DataLens**, **Sales Recording Using OCR**, **Book Recommendation System**), " +
      "technical skills, education, certifications, or contact details."
    );
  }

  const topDoc = ranked[0].doc;
  const sections = [formatMarkdownForChat(topDoc.content)];

  // Never mix projects_index with a specific project doc, or mix two unrelated project docs
  if (
    ranked.length > 1 &&
    ranked[1].score >= ranked[0].score * 0.65 &&
    ranked[1].doc.filename !== topDoc.filename &&
    topDoc.docType !== "project" &&
    ranked[1].doc.docType !== "projects_index" &&
    sections[0].length < 1500
  ) {
    sections.push(formatMarkdownForChat(ranked[1].doc.content));
  }

  return sections.join("\n\n");
}
