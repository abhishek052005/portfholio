"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ExternalLink, Layers, Play, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import SpotlightCard from "./SpotlightCard";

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

const GithubIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
  </svg>
);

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
    tags: ["Python", "OCR", "LLM", "FastAPI"],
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
  {
    title: "Travelbrain",
    description:
      "An intelligent AI travel planner powered by LangGraph that researches destinations, accommodations, and activities to craft tailored, day-by-day itineraries around your budget and interests.",
    tags: ["Python", "LangGraph", "LangChain", "Gemini API", "FastAPI", "Streamlit"],
    category: "Agentic AI",
    liveUrl: "https://travelbrain1.vercel.app/",
    githubUrl: "https://github.com/abhishek052005/TravelAgent",
    image: "/travelbrain.png",
    video: "/travelbrain.mp4",
  },
] satisfies Project[];

export default function Projects() {
  const [activeVideo, setActiveVideo] = useState<Project | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const categories = ["All", ...Array.from(new Set(projects.map((p) => p.category)))];
  const filteredProjects =
    selectedCategory === "All"
      ? projects
      : projects.filter((project) => project.category === selectedCategory);

  useEffect(() => {
    if (!activeVideo) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setActiveVideo(null);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeVideo]);

  return (
    <section id="projects" className="py-24 relative overflow-hidden grid-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Heading */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-card-surface/85 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-primary mb-3"
          >
            <Layers className="w-3.5 h-3.5" />
            My Works
          </motion.div>
          <motion.h3
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.08 }}
            className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight"
          >
            Featured Projects
          </motion.h3>
          <p className="mt-3 text-sm text-muted">
            Interactive AI, ML, and computer vision applications with live deployments and walkthrough demos.
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-12">
          {categories.map((category) => {
            const isSelected = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`relative px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer border ${
                  isSelected
                    ? "text-primary-foreground border-primary"
                    : "border-card-border bg-card-surface/75 text-muted hover:text-foreground hover:border-primary/40"
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="projectFilterPill"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-full bg-primary shadow-[0_0_20px_-4px_rgba(34,211,238,0.55)]"
                  />
                )}
                <span className="relative z-10">{category}</span>
              </button>
            );
          })}
        </div>

        {/* Balanced 2x2 Grid */}
        <motion.div
          layout
          className={`grid grid-cols-1 ${filteredProjects.length > 1 ? "md:grid-cols-2" : "max-w-2xl mx-auto"} gap-8`}
        >
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project, index) => (
              <motion.article
                layout
                key={project.title}
                initial={{ opacity: 0, y: 28, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.4, delay: index * 0.06 }}
                className="group h-full"
              >
                <SpotlightCard tilt className="flex h-full flex-col rounded-3xl">
                  <div className="flex h-full flex-col">
                    {/* Media Banner */}
                    <div className="relative h-56 overflow-hidden border-b border-card-border bg-gradient-to-br from-primary/20 via-background to-accent/20">
                      {project.image ? (
                        <Image
                          src={project.image}
                          alt={`${project.title} interface`}
                          fill
                          sizes="(max-width: 768px) 100vw, 50vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full flex-col justify-between p-6">
                          <span className="text-xs font-bold uppercase tracking-wider text-primary">
                            {project.category}
                          </span>
                          <div>
                            <div className="mb-3 h-2 w-2/3 rounded bg-primary/40" />
                            <div className="h-2 w-1/2 rounded bg-accent/30" />
                          </div>
                        </div>
                      )}

                      {/* Bottom gradient fade */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#161E2D]/90 via-[#161E2D]/30 to-transparent"
                      />

                      {/* Floating Category Badge */}
                      <span className="absolute top-4 left-4 z-10 rounded-full border border-primary/40 bg-[#0B0F19]/80 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-primary backdrop-blur-md">
                        {project.category}
                      </span>

                      {project.video && (
                        <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#0B0F19]/10 transition-colors duration-300 group-hover:bg-[#0B0F19]/45">
                          <button
                            type="button"
                            onClick={() => setActiveVideo(project)}
                            aria-label={`Watch ${project.title} video`}
                            className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-primary/70 bg-primary text-primary-foreground opacity-100 shadow-[0_0_32px_rgba(34,211,238,0.65)] ring-4 ring-primary/25 transition duration-300 hover:scale-110 hover:bg-primary-hover focus-visible:scale-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary md:opacity-0 md:scale-90 md:group-hover:scale-100 md:group-hover:opacity-100 md:group-focus-within:scale-100 md:group-focus-within:opacity-100 cursor-pointer"
                          >
                            <Play className="ml-0.5 h-5 w-5 fill-current" />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex flex-1 flex-col justify-between gap-5 p-6 sm:p-7">
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors">
                            {project.title}
                          </h4>
                          {project.video && (
                            <button
                              type="button"
                              onClick={() => setActiveVideo(project)}
                              className="inline-flex items-center gap-1 rounded-lg border border-primary/25 bg-primary/10 px-2.5 py-1 text-[10px] font-bold text-primary hover:bg-primary/20 transition-colors cursor-pointer shrink-0"
                            >
                              <Play className="w-2.5 h-2.5 fill-current" />
                              Demo Video
                            </button>
                          )}
                        </div>
                        <p className="text-xs sm:text-sm leading-relaxed text-muted">
                          {project.description}
                        </p>
                      </div>

                      <div className="space-y-4">
                        <div className="flex flex-wrap gap-1.5">
                          {project.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-lg border border-card-border bg-background/70 px-2.5 py-1 text-[10px] font-semibold text-foreground/85"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>

                        <div className="flex gap-3 pt-1">
                          {project.liveUrl && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn-shimmer flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground hover:bg-primary-hover shadow-[0_0_20px_-6px_rgba(34,211,238,0.55)] transition-all"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                              Live Demo
                            </a>
                          )}
                          {project.githubUrl && (
                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-card-border bg-background/60 px-4 py-2.5 text-xs font-semibold text-foreground hover:border-primary/50 hover:text-primary transition-all"
                            >
                              <GithubIcon className="h-3.5 w-3.5" />
                              GitHub Code
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </SpotlightCard>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      {activeVideo && typeof document !== "undefined" && createPortal(
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0B0F19]/80 p-4 backdrop-blur-md"
          onClick={() => setActiveVideo(null)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-video-title"
            onClick={(event) => event.stopPropagation()}
            className="flex max-h-[min(680px,calc(100vh-2rem))] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-primary/35 bg-card-surface shadow-[0_0_50px_-10px_rgba(34,211,238,0.35)]"
          >
            <header className="flex items-center justify-between border-b border-card-border bg-background/40 px-4 py-3.5">
              <div>
                <h2 id="project-video-title" className="text-sm font-bold text-foreground">
                  {activeVideo.title}
                </h2>
                <p className="mt-0.5 text-xs text-muted">Project walkthrough</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                aria-label="Close video"
                className="rounded-lg p-2 text-muted transition hover:bg-primary/10 hover:text-primary cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </header>
            <div className="bg-[#0B0F19]">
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
