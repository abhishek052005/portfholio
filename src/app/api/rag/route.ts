import { NextRequest, NextResponse } from "next/server";
import { answerFromLocalKnowledgeBase } from "@/lib/localRag";

type HistoryItem = {
  role: "user" | "assistant";
  content: string;
};

function sanitizeHistory(raw: unknown): HistoryItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is HistoryItem =>
        typeof item === "object" &&
        item !== null &&
        (item.role === "user" || item.role === "assistant") &&
        typeof item.content === "string" &&
        item.content.trim().length > 0,
    )
    .slice(-10)
    .map((item) => ({
      role: item.role,
      content: item.content.trim().slice(0, 2000),
    }));
}

function resolveRagEndpoint(): string | null {
  const configured = process.env.RAG_API_URL?.trim();
  const raw = configured || (process.env.NODE_ENV !== "production" ? "http://127.0.0.1:8000/ask" : "");
  if (!raw) return null;

  try {
    const parsed = new URL(raw);
    if (!parsed.pathname || parsed.pathname === "/") {
      parsed.pathname = "/ask";
    }
    return parsed.toString();
  } catch {
    return raw;
  }
}

export async function POST(request: NextRequest) {
  let body: { question?: unknown; history?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  if (typeof body.question !== "string" || !body.question.trim()) {
    return NextResponse.json({ error: "A question is required." }, { status: 400 });
  }

  const question = body.question.trim();
  const history = sanitizeHistory(body.history);
  const ragApiUrl = resolveRagEndpoint();

  if (ragApiUrl) {
    try {
      const response = await fetch(ragApiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, history }),
        signal: AbortSignal.timeout(25000),
      });

      const rawText = await response.text();
      let data: { answer?: string } = {};
      try {
        data = JSON.parse(rawText);
      } catch {
        data = {};
      }

      if (response.ok && typeof data.answer === "string" && data.answer.trim()) {
        return NextResponse.json({ answer: data.answer, source: "rag-backend" });
      }
    } catch {
      // Fall through to local knowledge base if backend is offline or unconfigured
    }
  }

  const fallbackAnswer = answerFromLocalKnowledgeBase(question, history);
  return NextResponse.json({ answer: fallbackAnswer, source: "local-kb" });
}
