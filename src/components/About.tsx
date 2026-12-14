"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BrainCircuit, GraduationCap, Rocket, Sparkles, Terminal } from "lucide-react";
import SpotlightCard from "./SpotlightCard";

const focusAreaDetails: Record<string, string> = {
  "Machine Learning":
    "Supervised & unsupervised modeling, feature engineering, evaluation pipelines, and collaborative/content-based recommenders.",
  "Generative AI":
    "LLM orchestration with LangChain & Gemini API, Retrieval-Augmented Generation (RAG), and prompt-driven analytics.",
  "Computer Vision":
    "Image preprocessing, document parsing pipelines, and OpenCV-powered visual automation workflows.",
  OCR:
    "Automated receipt & invoice digitization extracting structured sales records using OCR + LLM post-processing.",
  "Recommendation Systems":
    "Hybrid similarity scoring and personalized discovery engines deployed with Flask and interactive web UIs.",
};

const highlights = [
  { label: "Deployed AI Apps", value: "4+" },
  { label: "Core Focus", value: "ML • GenAI • CV" },
  { label: "Architecture", value: "Full-Stack AI" },
  { label: "Degree Track", value: "B.E. AIML" },
];

export default function About() {
  const focusAreas = Object.keys(focusAreaDetails);
  const [selectedArea, setSelectedArea] = useState<string>(focusAreas[0]);

  return (
    <section id="about" className="py-24 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-card-surface/85 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-primary mb-3"
          >
            <Sparkles className="w-3.5 h-3.5" />
            About Me
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.08 }}
            className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight"
          >
            Engineering Intelligent Systems
          </motion.h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          {/* Left Pillar Cards + Engineering Highlights */}
          <div className="lg:col-span-5 flex flex-col gap-5 justify-between">
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45 }}
            >
              <SpotlightCard tilt className="rounded-2xl p-6">
                <div className="flex gap-4 items-start">
                  <div className="p-3 rounded-xl bg-primary/12 border border-primary/25 text-primary shrink-0">
                    <GraduationCap className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-foreground">AI &amp; Machine Learning</h4>
                    <p className="text-sm text-muted mt-1 leading-relaxed">
                      Final-year AI &amp; Machine Learning Engineering student building a strong foundation in intelligent systems and applied problem-solving.
                    </p>
                  </div>
                </div>
              </SpotlightCard>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: 0.08 }}
            >
              <SpotlightCard tilt className="rounded-2xl p-6">
                <div className="flex gap-4 items-start">
                  <div className="p-3 rounded-xl bg-primary/12 border border-primary/25 text-primary shrink-0">
                    <BrainCircuit className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-foreground">Building Applied AI</h4>
                    <p className="text-sm text-muted mt-1 leading-relaxed">
                      Turning machine learning, Generative AI, computer vision, OCR, and recommendation systems into functional applications.
                    </p>
                  </div>
                </div>
              </SpotlightCard>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: 0.16 }}
            >
              <SpotlightCard tilt className="rounded-2xl p-6">
                <div className="flex gap-4 items-start">
                  <div className="p-3 rounded-xl bg-accent/12 border border-accent/25 text-accent shrink-0">
                    <Rocket className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-foreground">From Model to Product</h4>
                    <p className="text-sm text-muted mt-1 leading-relaxed">
                      Turning machine learning experiments into usable, deployable applications with clean APIs and responsive interfaces.
                    </p>
                  </div>
                </div>
              </SpotlightCard>
            </motion.div>

            {/* Engineering Highlights Grid */}
            <div className="grid grid-cols-2 gap-3.5">
              {highlights.map((item, idx) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: 0.2 + idx * 0.06 }}
                >
                  <SpotlightCard className="rounded-2xl p-4 text-center h-full">
                    <p className="text-base sm:text-lg font-extrabold text-primary tracking-tight">
                      {item.value}
                    </p>
                    <p className="text-[11px] font-semibold text-muted mt-1">
                      {item.label}
                    </p>
                  </SpotlightCard>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Right Narrative + Interactive Focus Areas */}
          <div className="lg:col-span-7 flex flex-col">
            <motion.div
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="h-full"
            >
              <SpotlightCard className="rounded-3xl p-7 sm:p-8 h-full">
                <div className="h-full flex flex-col justify-between">
                  <div className="space-y-4 text-justify md:text-left">
                  <h3 className="text-2xl font-bold text-foreground">
                    Building AI That Works in the Real World
                  </h3>
                  <p className="text-sm sm:text-base text-muted leading-relaxed">
                    I&apos;m a final-year AI &amp; Machine Learning Engineering student aspiring to build my career as an ML Engineer. I enjoy exploring how data, machine learning, and AI can be transformed into practical solutions for real-world problems.
                  </p>
                  <p className="text-sm sm:text-base text-muted leading-relaxed">
                    My work spans machine learning, Generative AI, computer vision, OCR, and recommendation systems. I learn by building, experimenting, debugging, and improving applications while strengthening my skills in Python, data analysis, APIs, deployment, and problem-solving.
                  </p>
                  <p className="text-sm sm:text-base text-muted leading-relaxed">
                    My goal is to design and deploy reliable AI/ML applications that are genuinely useful, while continuing to learn, collaborate, and solve meaningful problems with technology.
                  </p>
                </div>

                {/* Interactive Focus Areas */}
                <div className="mt-7 pt-6 border-t border-card-border space-y-3.5">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-foreground tracking-wider uppercase flex items-center gap-2">
                      <Terminal className="w-3.5 h-3.5 text-primary" />
                      Interactive Focus Areas
                    </h4>
                    <span className="text-[11px] font-mono text-muted">Click to inspect</span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {focusAreas.map((area) => {
                      const active = selectedArea === area;
                      return (
                        <button
                          key={area}
                          type="button"
                          onClick={() => setSelectedArea(area)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer border ${
                            active
                              ? "border-primary/70 bg-primary/15 text-primary shadow-[0_0_20px_-6px_rgba(34,211,238,0.5)]"
                              : "border-card-border bg-background/60 text-muted hover:border-primary/35 hover:text-foreground"
                          }`}
                        >
                          {area}
                        </button>
                      );
                    })}
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={selectedArea}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2 }}
                      className="rounded-xl border border-primary/20 bg-background/65 px-4 py-3 text-xs sm:text-sm text-muted leading-relaxed"
                    >
                      <span className="font-bold text-primary mr-1.5">{selectedArea}:</span>
                      {focusAreaDetails[selectedArea]}
                    </motion.div>
                  </AnimatePresence>
                </div>
                </div>
              </SpotlightCard>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
