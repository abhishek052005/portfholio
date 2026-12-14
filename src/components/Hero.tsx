"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, ChevronDown, Cpu, Download, Layers, Mail, MapPin, Sparkles } from "lucide-react";
import Image from "next/image";
import RagAssistant from "./RagAssistant";

const roles = [
  "Data Scientist",
  "ML Engineer",
  "GenAI & Agentic Developer",
  "Python & Computer Vision",
];

const GithubIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
  </svg>
);

const LinkedinIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path fillRule="evenodd" d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" clipRule="evenodd" />
  </svg>
);

export default function Hero() {
  const [roleIndex, setRoleIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });

  useEffect(() => {
    let timer: NodeJS.Timeout;
    const currentFullText = roles[roleIndex];
    const typingSpeed = isDeleting ? 35 : 72;

    if (!isDeleting && displayedText === currentFullText) {
      timer = setTimeout(() => setIsDeleting(true), 1900);
    } else if (isDeleting && displayedText === "") {
      timer = setTimeout(() => {
        setIsDeleting(false);
        setRoleIndex((prev) => (prev + 1) % roles.length);
      }, 150);
    } else {
      timer = setTimeout(() => {
        setDisplayedText(
          isDeleting
            ? currentFullText.substring(0, displayedText.length - 1)
            : currentFullText.substring(0, displayedText.length + 1),
        );
      }, typingSpeed);
    }

    return () => clearTimeout(timer);
  }, [displayedText, isDeleting, roleIndex]);

  const handleHeroCardMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const rotateX = ((y - rect.height / 2) / (rect.height / 2)) * -10;
    const rotateY = ((x - rect.width / 2) / (rect.width / 2)) * 10;
    setTilt({ rotateX, rotateY });
  };

  const handleHeroCardLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  const handleScrollToContact = (e: React.MouseEvent) => {
    e.preventDefault();
    document.querySelector("#contact")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleScrollToProjects = (e: React.MouseEvent) => {
    e.preventDefault();
    document.querySelector("#projects")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleScrollToAbout = (e: React.MouseEvent) => {
    e.preventDefault();
    document.querySelector("#about")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center justify-center pt-28 pb-14 overflow-hidden grid-bg"
    >
      {/* Dynamic Ambient Orbs */}
      <div className="pointer-events-none absolute top-16 left-[12%] w-80 h-80 rounded-full bg-primary/15 blur-[110px] animate-pulse-slow -z-0" />
      <div className="pointer-events-none absolute bottom-16 right-[10%] w-96 h-96 rounded-full bg-accent/12 blur-[120px] animate-pulse-slow -z-0" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full text-center md:text-left z-10 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Hero Left Content */}
          <div className="lg:col-span-7 space-y-6">
            {/* Live Telemetry Status Pill */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-primary/30 bg-card-surface/90 backdrop-blur-md text-xs font-semibold text-primary shadow-[0_0_24px_-6px_rgba(34,211,238,0.35)]"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
              </span>
              <span className="tracking-wide">AI &amp; ML Engineer • Building Applied Intelligence</span>
            </motion.div>

            <div className="space-y-2.5">
              <motion.h2
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.08 }}
                className="text-base md:text-lg font-medium text-muted tracking-wide"
              >
                Hi there, I&apos;m
              </motion.h2>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.16 }}
                className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight"
              >
                <span className="animate-gradient-text bg-gradient-to-r from-[#22D3EE] via-[#F8FAFC] to-[#38BDF8] bg-clip-text text-transparent text-glow">
                  Abhishek Tiwari
                </span>
              </motion.h1>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.24 }}
                className="text-xl sm:text-2xl font-bold text-foreground h-9 flex items-center justify-center md:justify-start"
              >
                <span className="font-mono text-primary mr-2">&gt;_</span>
                <span>{displayedText}</span>
                <span className="w-1.5 h-6 bg-primary ml-1.5 animate-pulse shadow-[0_0_10px_#22D3EE]" />
              </motion.div>
            </div>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.32 }}
              className="text-sm md:text-base text-muted max-w-2xl leading-relaxed mx-auto md:mx-0 text-justify md:text-left"
            >
              I&apos;m an aspiring Data Scientist with a strong foundation in mathematics, statistics, and programming. I&apos;m passionate about machine learning and love turning raw data into meaningful, production-ready insights.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.38 }}
            >
              <RagAssistant />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.44 }}
              className="flex items-center gap-2.5 justify-center md:justify-start text-xs font-semibold text-muted"
            >
              <MapPin className="w-4 h-4 text-primary" />
              <span>AIML Engineering student at Universal College of Engineering</span>
            </motion.div>

            {/* Call to Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="flex flex-wrap gap-3.5 justify-center md:justify-start"
            >
              <a
                href="#contact"
                onClick={handleScrollToContact}
                className="btn-shimmer flex items-center gap-2 px-6 py-3 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground text-xs font-bold transition-all duration-200 shadow-[0_0_28px_-4px_rgba(34,211,238,0.55)] hover:shadow-[0_0_36px_-2px_rgba(34,211,238,0.75)] hover:-translate-y-0.5 cursor-pointer"
              >
                Hire Me
                <ArrowRight className="w-4 h-4" />
              </a>

              <a
                href="#projects"
                onClick={handleScrollToProjects}
                className="flex items-center gap-2 px-6 py-3 rounded-xl border border-card-border bg-card-surface/85 backdrop-blur-md hover:border-primary/50 hover:bg-card-surface text-foreground text-xs font-bold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_0_24px_-8px_rgba(34,211,238,0.3)] cursor-pointer"
              >
                View Projects
              </a>

              <a
                href="/abhishek's_resume.pdf"
                download="abhishek's_resume.pdf"
                className="flex items-center gap-2 px-6 py-3 rounded-xl border border-card-border bg-card-surface/85 backdrop-blur-md hover:border-primary/50 hover:text-primary text-foreground text-xs font-bold transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Resume CV
              </a>
            </motion.div>

            {/* Social Links */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.58 }}
              className="flex items-center justify-center md:justify-start gap-3.5 pt-1"
            >
              <a
                href="https://github.com/abhishek052005"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-xl border border-card-border bg-card-surface/80 hover:border-primary/60 text-muted hover:text-primary hover:shadow-[0_0_20px_-4px_rgba(34,211,238,0.45)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                aria-label="GitHub"
              >
                <GithubIcon className="w-4.5 h-4.5" />
              </a>
              <a
                href="https://www.linkedin.com/in/abhishek-tiwari-795356381/"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-xl border border-card-border bg-card-surface/80 hover:border-primary/60 text-muted hover:text-primary hover:shadow-[0_0_20px_-4px_rgba(34,211,238,0.45)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                aria-label="LinkedIn"
              >
                <LinkedinIcon className="w-4.5 h-4.5" />
              </a>
              <a
                href="mailto:abhishektiwari8134@gmail.com"
                className="p-2.5 rounded-xl border border-card-border bg-card-surface/80 hover:border-primary/60 text-muted hover:text-primary hover:shadow-[0_0_20px_-4px_rgba(34,211,238,0.45)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                aria-label="Email"
              >
                <Mail className="w-4.5 h-4.5" />
              </a>
            </motion.div>
          </div>

          {/* Hero Right Column: Interactive 3D Hologram Profile Card */}
          <div className="hidden lg:flex lg:col-span-5 justify-center items-center">
            <motion.div
              ref={cardRef}
              onMouseMove={handleHeroCardMove}
              onMouseLeave={handleHeroCardLeave}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, type: "spring" }}
              style={{
                transform: `perspective(1000px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
                transition: "transform 0.16s ease-out",
              }}
              className="relative w-80 h-80 xl:w-[410px] xl:h-[410px] flex items-center justify-center"
            >
              {/* Outer orbital dashed cyan rings */}
              <div className="absolute inset-0 rounded-full border border-dashed border-primary/35 animate-[spin_36s_linear_infinite]" />
              <div className="absolute inset-5 rounded-full border border-dashed border-accent/25 animate-[spin_22s_linear_infinite_reverse]" />

              {/* Electric cyan halo */}
              <div className="absolute inset-12 rounded-full bg-gradient-to-tr from-primary/30 to-accent/25 blur-3xl animate-pulse-slow" />

              {/* Main Hologram Frame */}
              <div className="relative w-64 h-64 xl:w-76 xl:h-76 rounded-3xl overflow-hidden border border-primary/40 bg-card-surface shadow-[0_0_50px_-10px_rgba(34,211,238,0.35)] animate-float">
                <Image
                  src="/bg.png"
                  alt="Abhishek Tiwari"
                  fill
                  sizes="(max-width: 768px) 100vw, 540px"
                  loading="eager"
                  className="object-cover"
                />

                {/* Holographic scanline overlay */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 h-20 bg-gradient-to-b from-transparent via-primary/20 to-transparent animate-scanline"
                />

                {/* Corner HUD brackets */}
                <div className="pointer-events-none absolute top-3 left-3 h-4 w-4 border-t-2 border-l-2 border-primary/80 rounded-tl-sm" />
                <div className="pointer-events-none absolute top-3 right-3 h-4 w-4 border-t-2 border-r-2 border-primary/80 rounded-tr-sm" />
                <div className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 border-b-2 border-l-2 border-primary/80 rounded-bl-sm" />
                <div className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 border-b-2 border-r-2 border-primary/80 rounded-br-sm" />

                {/* Bottom HUD tag */}
                <div className="absolute inset-x-3 bottom-3 flex items-center justify-between rounded-xl border border-primary/25 bg-[#0B0F19]/80 px-3 py-1.5 backdrop-blur-md">
                  <span className="font-mono text-[10px] font-semibold tracking-wider text-primary uppercase">
                    AIML // ENGINEER
                  </span>
                  <span className="flex items-center gap-1 font-mono text-[10px] text-[#F8FAFC]">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                    ONLINE
                  </span>
                </div>
              </div>

              {/* Floating Orbiting Skill Badges */}
              <motion.div
                animate={{ y: [-4, 6, -4] }}
                transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                className="absolute top-7 -left-2 flex items-center gap-2 rounded-2xl border border-primary/35 bg-card-surface/95 px-3.5 py-2 shadow-[0_8px_24px_rgba(0,0,0,0.45)] backdrop-blur-xl"
              >
                <Cpu className="h-4 w-4 text-primary" />
                <span className="text-xs font-bold text-foreground">ML &amp; Deep Learning</span>
              </motion.div>

              <motion.div
                animate={{ y: [5, -5, 5] }}
                transition={{ repeat: Infinity, duration: 4.6, ease: "easeInOut" }}
                className="absolute bottom-10 -right-3 flex items-center gap-2 rounded-2xl border border-primary/35 bg-card-surface/95 px-3.5 py-2 shadow-[0_8px_24px_rgba(0,0,0,0.45)] backdrop-blur-xl"
              >
                <Sparkles className="h-4 w-4 text-primary" />
                <span className="text-xs font-bold text-foreground">GenAI &amp; LangGraph</span>
              </motion.div>

              <motion.div
                animate={{ y: [-3, 5, -3] }}
                transition={{ repeat: Infinity, duration: 5.2, ease: "easeInOut" }}
                className="absolute -bottom-1 left-6 flex items-center gap-2 rounded-2xl border border-card-border bg-card-surface/95 px-3 py-1.5 shadow-lg backdrop-blur-xl"
              >
                <Layers className="h-3.5 w-3.5 text-accent" />
                <span className="text-[11px] font-semibold text-muted">CV • OCR • RAG</span>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Scroll Down Indicator */}
      <motion.a
        href="#about"
        onClick={handleScrollToAbout}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        aria-label="Scroll to About section"
        className="hidden sm:flex absolute bottom-6 left-1/2 -translate-x-1/2 flex-col items-center gap-1 text-[11px] font-mono uppercase tracking-widest text-muted hover:text-primary transition-colors cursor-pointer z-10"
      >
        <span>Explore</span>
        <motion.div
          animate={{ y: [0, 5, 0] }}
          transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
        >
          <ChevronDown className="w-4 h-4 text-primary" />
        </motion.div>
      </motion.a>
    </section>
  );
}
