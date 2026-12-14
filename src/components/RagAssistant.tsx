"use client";

import { FormEvent, Fragment, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { LoaderCircle, RotateCcw, Send, Sparkles, X } from "lucide-react";

type Message = { role: "user" | "assistant"; content: string };

const quickPrompts = [
  "Tell me about Travelbrain",
  "What are your top ML skills?",
  "How does Sales Recording OCR work?",
  "Why should we hire Abhishek?",
];

function formatAnswer(value: string) {
  return value.replace(/\\n/g, "\n").trim();
}

function renderFormattedText(text: string) {
  // Split by markdown links [label](url), raw URLs, or **bold** spans
  const tokenRegex = /(\[[^\]]+\]\(https?:\/\/[^\s)]+\)|https?:\/\/[^\s)]+|\*\*[^*]+\*\*)/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, index) => {
    const mdLinkMatch = part.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if (mdLinkMatch) {
      return (
        <a
          key={index}
          href={mdLinkMatch[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-primary underline decoration-primary/50 underline-offset-2 hover:text-primary-hover"
        >
          {mdLinkMatch[1]}
        </a>
      );
    }

    if (/^https?:\/\/[^\s)]+$/.test(part)) {
      return (
        <a
          key={index}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="break-all font-semibold text-primary underline decoration-primary/50 underline-offset-2 hover:text-primary-hover"
        >
          {part}
        </a>
      );
    }

    if (/^\*\*[^*]+\*\*$/.test(part)) {
      return (
        <strong key={index} className="font-bold text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }

    return <Fragment key={index}>{part}</Fragment>;
  });
}

export default function RagAssistant() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  async function askQuestion(value: string) {
    const trimmedQuestion = value.trim();
    if (!trimmedQuestion || isLoading) return;

    const recentHistory = messages.slice(-8);

    setIsOpen(true);
    setQuestion("");
    setMessages((current) => [...current, { role: "user", content: trimmedQuestion }]);
    setIsLoading(true);

    try {
      const response = await fetch("/api/rag", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: trimmedQuestion,
          history: recentHistory,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "The RAG assistant could not answer right now.");
      }

      setMessages((current) => [...current, { role: "assistant", content: formatAnswer(data.answer) }]);
    } catch (requestError) {
      setMessages((current) => [
        ...current,
        { role: "assistant", content: requestError instanceof Error ? requestError.message : "Something went wrong." },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void askQuestion(question);
  }

  return (
    <>
      <div className="relative group w-full max-w-xl mx-auto md:mx-0">
        {/* Subtle electric cyan glow behind the bar */}
        <div
          aria-hidden="true"
          className="absolute -inset-0.5 rounded-2xl bg-gradient-to-r from-primary/35 via-accent/20 to-primary/35 opacity-60 blur-sm transition duration-500 group-hover:opacity-100"
        />
        <div className="relative rounded-2xl border border-primary/25 bg-card-surface/95 p-3 text-left shadow-xl backdrop-blur-xl">
          <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
            <div className="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl border border-card-border bg-background/75 px-3.5 focus-within:border-primary/60 focus-within:shadow-[0_0_16px_rgba(34,211,238,0.18)] transition-all">
              <Sparkles className="h-4 w-4 shrink-0 text-primary animate-pulse" />
              <input
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder="Ask my AI assistant about projects, skills..."
                aria-label="Ask the RAG assistant a question"
                className="min-w-0 flex-1 bg-transparent py-2.5 text-sm text-foreground outline-none placeholder:text-muted/75"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading || !question.trim()}
              className="btn-shimmer inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground transition hover:bg-primary-hover shadow-[0_0_20px_-4px_rgba(34,211,238,0.5)] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              Ask AI
            </button>
          </form>

          {/* Suggested quick prompts */}
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-mono uppercase tracking-wider text-muted mr-1">
              Try:
            </span>
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => void askQuestion(prompt)}
                className="rounded-lg border border-card-border bg-background/60 px-2.5 py-1 text-[11px] font-medium text-muted hover:border-primary/50 hover:text-primary hover:bg-primary/10 transition-all cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      </div>

      {isMounted && isOpen && createPortal(
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0B0F19]/75 p-4 backdrop-blur-md"
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="rag-dialog-title"
            onClick={(event) => event.stopPropagation()}
            className="flex max-h-[min(680px,calc(100vh-2rem))] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-primary/35 bg-card-surface shadow-[0_0_50px_-10px_rgba(34,211,238,0.3)]"
          >
            <header className="flex items-center justify-between border-b border-card-border bg-background/40 px-4 py-3.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/15 border border-primary/30 text-primary">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <h2 id="rag-dialog-title" className="text-sm font-bold text-foreground">
                    Portfolio AI Assistant
                  </h2>
                  <p className="mt-0.5 text-xs text-muted">
                    Ask about Abhishek&apos;s projects, ML stack, or experience.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setMessages([])}
                    title="Clear conversation"
                    aria-label="Clear conversation"
                    className="rounded-lg p-2 text-muted transition hover:bg-primary/10 hover:text-primary cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close conversation"
                  className="rounded-lg p-2 text-muted transition hover:bg-primary/10 hover:text-primary cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </header>

            <div
              ref={scrollContainerRef}
              className="min-h-56 flex-1 space-y-3 overflow-y-auto p-4"
            >
              {messages.length === 0 && !isLoading && (
                <div className="space-y-3 py-4 text-center">
                  <p className="text-xs text-muted">
                    Start a conversation or pick a suggested question:
                  </p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {quickPrompts.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => void askQuestion(prompt)}
                        className="rounded-xl border border-card-border bg-background/60 px-3 py-1.5 text-xs font-medium text-muted hover:border-primary/50 hover:text-primary transition-all cursor-pointer"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((message, index) => (
                <div
                  key={`${message.role}-${index}`}
                  className={`max-w-[88%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm leading-6 ${
                    message.role === "user"
                      ? "ml-auto bg-primary text-primary-foreground font-medium shadow-[0_0_16px_-4px_rgba(34,211,238,0.45)]"
                      : "border border-card-border bg-background/70 text-foreground"
                  }`}
                >
                  {message.role === "assistant"
                    ? renderFormattedText(message.content)
                    : message.content}
                </div>
              ))}
              {isLoading && (
                <div className="flex items-center gap-2 text-xs text-primary font-mono">
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Querying knowledge base...
                </div>
              )}
            </div>

            <form onSubmit={handleSubmit} className="flex gap-2 border-t border-card-border bg-background/40 p-3">
              <input
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder="Continue the conversation..."
                aria-label="Continue the conversation"
                autoFocus
                className="min-w-0 flex-1 rounded-xl border border-card-border bg-background/70 px-3 py-2.5 text-sm text-foreground outline-none placeholder:text-muted/70 focus:border-primary"
              />
              <button
                type="submit"
                disabled={isLoading || !question.trim()}
                aria-label="Send message"
                className="rounded-xl bg-primary p-2.5 text-primary-foreground transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </section>
        </div>,
        document.body,
      )}
    </>
  );
}
