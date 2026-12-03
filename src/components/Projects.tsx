"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ExternalLink, Play, X } from "lucide-react";
import { motion } from "framer-motion";
import Image from "next/image";

type Project = {
  title: string;
  description: string;
  tags: string[];
  category: string;
  liveUrl: string;
  githubUrl: string;
  image?: string;
  video?: string;
};

const projects = [
  {
    title: "Book Recommendation System",
    description:
      "A scalable recommendation system using collaborative and content-based filtering to deliver personalized book suggestions.",
    tags: ["Python", "Pandas", "Scikit-learn", "Flask", "Machine Learning"],
    category: "Machine Learning",
    liveUrl: "https://book-recommendation-tzl9.onrender.com/",
    githubUrl: "https://github.com",
    image: "/book.png",
    video: "/books.mp4",
  },
  {
    title: "Sales Recording Using OCR",
    description:
      "An automated sales data extraction and recording system powered by Optical Character Recognition to digitize receipts and invoices.",
    tags: ["Python", "OCR", "llm", "fastapi"],
    category: "Computer Vision",
    liveUrl: "https://sales-recording-using-ocr.vercel.app/",
    githubUrl: "https://github.com/abhishek052005/Sales-Recording-Using-OCR",
    image: "/ocr.png",
    video: "/ocr.mp4",
  },
  {
    title: "DataLens",
    description:
      "An interactive data exploration and analytics tool designed to uncover insights, clean datasets, and generate automated visualizations.",
    tags: ["Python", "Pandas", "Data Analysis", "Visualization", "LLM", "Generative AI"],
    category: "Data Science",
    liveUrl: "https://data-lens-self.vercel.app/",
    githubUrl: "https://github.com/abhishek052005/DataLens",
    image: "/datalens.png",
    video: "/datalens.mp4",
  },
  // {
  //   title: "Chatbot using LangGraph",
  //   description:
  //     "A stateful, multi-turn conversational AI agent built with LangGraph to handle complex workflows, tool calling, and context retention.",
  //   tags: ["Python", "LangGraph", "LangChain", "LLM", "Generative AI"],
  //   category: "Generative AI",
  //   liveUrl: "",
  //   githubUrl: "https://github.com/abhishek052005/chatbot-using-langraph",
  // },
  // {
  //   title: "India Travel Recommendation",
  //   description:
  //     "A personalized travel recommendation platform suggesting destinations across India based on user preferences, budget, and interests.",
  //   tags: ["JavaScript", "Recommendation System", "Web Development"],
  //   category: "Web & ML",
  //   liveUrl: "",
  //   githubUrl: "https://github.com/abhishek052005/India-Travel-Recommendation",
  // },


] satisfies Project[];

export default function Projects() {
  const [activeVideo, setActiveVideo] = useState<Project | null>(null);

  useEffect(() => {
    if (!activeVideo) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setActiveVideo(null);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeVideo]);

  return (
    <section id="projects" className="py-24 relative overflow-hidden bg-background/50 grid-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16"><motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-base font-semibold text-primary tracking-wider uppercase">My Works</motion.h2><motion.h3 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-3xl sm:text-4xl font-extrabold text-foreground mt-2 tracking-tight">Featured Projects</motion.h3></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {projects.map((project, index) => (
            <motion.article
              key={project.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="group flex h-full flex-col overflow-hidden rounded-3xl border border-card-border bg-card-bg shadow-md glass"
            >
              <div className="relative h-40 overflow-hidden border-b border-card-border bg-gradient-to-br from-primary/20 via-background to-accent/20">
                {project.image ? (
                  <Image
                    src={project.image}
                    alt={`${project.title} interface`}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full flex-col justify-between p-6">
                    <span className="text-xs font-bold uppercase tracking-wider text-primary">{project.category}</span>
                    <div>
                      <div className="mb-3 h-2 w-2/3 rounded bg-primary/40" />
                      <div className="h-2 w-1/2 rounded bg-accent/30" />
                    </div>
                  </div>
                )}
                {project.video && (
                  <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/0 transition-colors duration-300 group-hover:bg-black/30">
                    <button
                      type="button"
                      onClick={() => setActiveVideo(project)}
                      aria-label={`Watch ${project.title} video`}
                      className="inline-flex h-14 w-14 shrink-0 scale-90 items-center justify-center rounded-full border border-white/60 bg-gradient-to-br from-primary to-accent text-primary-foreground opacity-100 shadow-[0_0_30px_var(--primary-glow)] ring-4 ring-white/20 transition duration-300 hover:scale-110 hover:shadow-[0_0_40px_var(--primary-glow)] focus-visible:scale-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white md:opacity-0 md:group-hover:scale-100 md:group-hover:opacity-100 md:group-focus-within:scale-100 md:group-focus-within:opacity-100"
                    >
                      <Play className="ml-0.5 h-5 w-5 fill-current" />
                    </button>
                  </div>
                )}
              </div>
              <div className="flex flex-1 flex-col justify-between gap-5 p-6">
                <div className="space-y-2">
                  <h4 className="text-lg font-bold text-foreground">{project.title}</h4>
                  <p className="text-xs leading-relaxed text-muted">{project.description}</p>
                </div>
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-1.5">
                    {project.tags.map((tag) => (
                      <span key={tag} className="rounded-lg bg-card-border px-2.5 py-1 text-[9px] font-semibold text-foreground/80">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-3">
                    {project.liveUrl && (
                      <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary-hover">
                        <ExternalLink className="h-4 w-4" />
                        Live Demo
                      </a>
                    )}
                    {project.githubUrl && (
                      <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="flex flex-1 items-center justify-center rounded-xl border border-card-border px-3 py-2 text-xs font-semibold text-foreground hover:bg-card-border">
                        GitHub Code
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
      {activeVideo && typeof document !== "undefined" && createPortal(
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/35 p-4 backdrop-blur-sm"
          onClick={() => setActiveVideo(null)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-video-title"
            onClick={(event) => event.stopPropagation()}
            className="glass flex max-h-[min(680px,calc(100vh-2rem))] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-primary/25 shadow-2xl"
          >
            <header className="flex items-center justify-between border-b border-card-border px-4 py-3">
              <div>
                <h2 id="project-video-title" className="text-sm font-bold text-foreground">{activeVideo.title}</h2>
                <p className="mt-0.5 text-xs text-muted">Project walkthrough</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                aria-label="Close video"
                className="rounded-lg p-2 text-muted transition hover:bg-card-border hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </header>
            <div className="bg-black">
              <video
                key={activeVideo.video}
                src={activeVideo.video}
                controls
                autoPlay
                playsInline
                preload="metadata"
                className="max-h-[min(70vh,560px)] w-full"
              >
                Your browser does not support the video tag.
              </video>
            </div>
          </section>
        </div>,
        document.body,
      )}
    </section>
  );
}
