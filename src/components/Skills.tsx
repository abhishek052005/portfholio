"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BrainCircuit,
  Code2,
  Database,
  Sparkles,
  Workflow,
  Wrench,
} from "lucide-react";

import {
  siC,
  siDjango,
  siDocker,
  siFastapi,
  siFlask,
  siGit,
  siHuggingface,
  siJavascript,
  siKeras,
  siLangchain,
  siMysql,
  siNumpy,
  siOpenjdk,
  siOpencv,
  siLanggraph,
  siPandas,
  siPostgresql,
  siPytorch,
  siPython,
  siReact,
  siScikitlearn,
  siStreamlit,
  siTailwindcss,
  siTensorflow,
  siTypescript,
} from "simple-icons";

import type { SimpleIcon } from "simple-icons";
import SpotlightCard from "./SpotlightCard";

type Skill = {
  name: string;
  icon?: SimpleIcon;
  color?: string;
};

type Category = {
  title: string;
  icon: typeof Code2;
  skills: Skill[];
};

const categories: Category[] = [
  {
    title: "Languages",
    icon: Code2,
    skills: [
      { name: "C", icon: siC, color: "#A8B9CC" },
      { name: "Python", icon: siPython, color: "#3776AB" },
      { name: "JavaScript", icon: siJavascript, color: "#F7DF1E" },
      { name: "TypeScript", icon: siTypescript, color: "#3178C6" },
      { name: "Java", icon: siOpenjdk, color: "#ED8B00" },
    ],
  },
  {
    title: "Frameworks and Libraries",
    icon: Wrench,
    skills: [
      { name: "React", icon: siReact, color: "#61DAFB" },
      { name: "Streamlit", icon: siStreamlit, color: "#FF4B4B" },
      { name: "Pandas", icon: siPandas, color: "#8B5CF6" },
      { name: "NumPy", icon: siNumpy, color: "#4DABCF" },
      { name: "Matplotlib", color: "#22D3EE" },
      { name: "Tailwind CSS", icon: siTailwindcss, color: "#06B6D4" },
    ],
  },
  {
    title: "Backend and Databases",
    icon: Database,
    skills: [
      { name: "Django", icon: siDjango, color: "#44B78B" },
      { name: "FastAPI", icon: siFastapi, color: "#009688" },
      { name: "Flask", icon: siFlask, color: "#F8FAFC" },
      { name: "PostgreSQL", icon: siPostgresql, color: "#4169E1" },
      { name: "MySQL", icon: siMysql, color: "#4479A1" },
    ],
  },
  {
    title: "Machine Learning",
    icon: BrainCircuit,
    skills: [
      { name: "TensorFlow", icon: siTensorflow, color: "#FF6F00" },
      { name: "Keras", icon: siKeras, color: "#D00000" },
      { name: "Scikit-learn", icon: siScikitlearn, color: "#F7931E" },
      { name: "PyTorch", icon: siPytorch, color: "#EE4C2C" },
      { name: "OpenCV", icon: siOpencv, color: "#5C3EE8" },
    ],
  },
  {
    title: "Generative AI",
    icon: Sparkles,
    skills: [
      { name: "LangChain", icon: siLangchain, color: "#2DD4BF" },
      { name: "Hugging Face", icon: siHuggingface, color: "#FFD21E" },
      { name: "NLP", color: "#EC4899" },
    ],
  },
  {
    title: "Agentic AI",
    icon: Workflow,
    skills: [
      { name: "LangGraph", icon: siLanggraph, color: "#F97316" },
    ],
  },
  {
    title: "Tools and Platforms",
    icon: Wrench,
    skills: [
      { name: "Git", icon: siGit, color: "#F05032" },
      { name: "Docker", icon: siDocker, color: "#2496ED" },
      { name: "AWS", color: "#FF9900" },
      { name: "VS Code", color: "#38BDF8" },
    ],
  },
];

const allSkills = categories.flatMap((category) => category.skills);
const marqueeRowOne = allSkills.slice(0, Math.ceil(allSkills.length / 2));
const marqueeRowTwo = allSkills.slice(Math.ceil(allSkills.length / 2));

function SkillLogo({ skill, active }: { skill: Skill; active?: boolean }) {
  if (skill.icon) {
    return (
      <svg
        viewBox="0 0 24 24"
        role="img"
        aria-label={`${skill.name} logo`}
        className="h-7 w-7 transition-all duration-300 group-hover/tile:scale-110"
        style={{ fill: active && skill.color ? skill.color : "var(--primary)" }}
      >
        <path d={skill.icon.path} />
      </svg>
    );
  }

  return (
    <span
      className="text-[11px] font-black tracking-tight transition-transform duration-300 group-hover/tile:scale-105"
      style={{
        color: active && skill.color ? skill.color : "var(--primary)",
      }}
      aria-hidden="true"
    >
      {skill.name.slice(0, 4).toUpperCase()}
    </span>
  );
}

function MarqueePill({ skill }: { skill: Skill }) {
  return (
    <div className="inline-flex items-center gap-2.5 rounded-2xl border border-card-border bg-card-surface/90 px-4 py-2.5 shadow-sm backdrop-blur-md hover:border-primary/50 hover:shadow-[0_0_20px_-6px_rgba(34,211,238,0.45)] transition-all shrink-0">
      {skill.icon ? (
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4 shrink-0"
          style={{ fill: skill.color || "var(--primary)" }}
          aria-hidden="true"
        >
          <path d={skill.icon.path} />
        </svg>
      ) : (
        <span
          className="h-2 w-2 rounded-full shrink-0"
          style={{ backgroundColor: skill.color || "var(--primary)" }}
        />
      )}
      <span className="text-xs font-bold text-foreground whitespace-nowrap">{skill.name}</span>
    </div>
  );
}

export default function Skills() {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [hoveredSkill, setHoveredSkill] = useState<string | null>(null);

  const filterOptions = ["All", ...categories.map((c) => c.title)];
  const visibleCategories =
    selectedCategory === "All"
      ? categories
      : categories.filter((c) => c.title === selectedCategory);

  return (
    <section
      id="skills"
      className="py-24 relative overflow-hidden grid-bg"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Heading */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-card-surface/85 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-primary mb-3"
          >
            <Code2 className="w-3.5 h-3.5" />
            Tech Stack
          </motion.div>
          <motion.h3
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.08 }}
            className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight"
          >
            Technical Skillset
          </motion.h3>
          <p className="mt-3 text-sm text-muted">
            Interactive tools, frameworks, and AI stacks I use to ship end-to-end systems.
          </p>
        </div>

        {/* Dual Kinetic Tech Marquee */}
        <div className="marquee-container relative mb-12 space-y-3 overflow-hidden py-2 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
          <div className="flex w-max gap-3 animate-marquee-left">
            {[...marqueeRowOne, ...marqueeRowOne].map((skill, index) => (
              <MarqueePill key={`row1-${skill.name}-${index}`} skill={skill} />
            ))}
          </div>
          <div className="flex w-max gap-3 animate-marquee-right">
            {[...marqueeRowTwo, ...marqueeRowTwo].map((skill, index) => (
              <MarqueePill key={`row2-${skill.name}-${index}`} skill={skill} />
            ))}
          </div>
        </div>

        {/* Interactive Category Filter Tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {filterOptions.map((option) => {
            const isSelected = selectedCategory === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => setSelectedCategory(option)}
                className={`relative px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer border ${
                  isSelected
                    ? "text-primary-foreground border-primary"
                    : "border-card-border bg-card-surface/75 text-muted hover:text-foreground hover:border-primary/40"
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="skillFilterPill"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-full bg-primary shadow-[0_0_20px_-4px_rgba(34,211,238,0.55)]"
                  />
                )}
                <span className="relative z-10">{option}</span>
              </button>
            );
          })}
        </div>

        {/* Categories Grid */}
        <motion.div
          layout
          className={`grid grid-cols-1 ${visibleCategories.length > 1 ? "md:grid-cols-2" : "max-w-3xl mx-auto"} gap-7 items-start`}
        >
          <AnimatePresence mode="popLayout">
            {visibleCategories.map((category, categoryIndex) => {
              const Icon = category.icon;

              return (
                <motion.div
                  layout
                  key={category.title}
                  initial={{ opacity: 0, y: 24, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.35, delay: categoryIndex * 0.04 }}
                >
                  <SpotlightCard className="p-6 rounded-3xl flex flex-col gap-6">
                    {/* Category Header */}
                    <div className="flex items-center justify-between border-b border-card-border pb-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-primary/12 border border-primary/25 text-primary shadow-sm">
                          <Icon className="w-5 h-5" />
                        </div>
                        <h4 className="text-lg font-bold text-foreground">
                          {category.title}
                        </h4>
                      </div>
                      <span className="rounded-full border border-card-border bg-background/60 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-muted">
                        {category.skills.length} {category.skills.length === 1 ? "skill" : "skills"}
                      </span>
                    </div>

                    {/* Skills Tiles */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                      {category.skills.map((skill) => {
                        const isSkillHovered = hoveredSkill === `${category.title}-${skill.name}`;
                        return (
                          <div
                            key={skill.name}
                            onMouseEnter={() => setHoveredSkill(`${category.title}-${skill.name}`)}
                            onMouseLeave={() => setHoveredSkill(null)}
                            className="group/tile p-3.5 rounded-2xl border border-card-border bg-background/60 hover:bg-background/95 flex flex-col items-center justify-center text-center gap-2.5 transition-all duration-200 hover:-translate-y-1 hover:border-primary/50 hover:shadow-[0_8px_24px_-8px_rgba(34,211,238,0.35)]"
                          >
                            <div className="w-11 h-11 rounded-xl bg-card-surface border border-card-border group-hover/tile:border-primary/40 flex items-center justify-center transition-colors">
                              <SkillLogo skill={skill} active={isSkillHovered} />
                            </div>

                            <p className="text-xs font-bold text-foreground group-hover/tile:text-primary transition-colors">
                              {skill.name}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </SpotlightCard>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
