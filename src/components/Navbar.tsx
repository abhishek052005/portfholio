"use client";

import { useState, useEffect } from "react";
import { useTheme } from "./ThemeProvider";
import { Menu, X, Sun, Moon, FileDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const navItems = [
  { name: "Home", href: "#home" },
  { name: "About", href: "#about" },
  { name: "Skills", href: "#skills" },
  { name: "Projects", href: "#projects" },
  { name: "Contact", href: "#contact" },
];

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("#home");

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const sectionIds = navItems.map((item) => item.href.replace("#", ""));
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveSection(`#${visible[0].target.id}`);
        }
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: [0.1, 0.3, 0.6] },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleLinkClick = (href: string) => {
    setIsOpen(false);
    setActiveSection(href);
    const element = document.querySelector(href);
    if (element) {
      setTimeout(() => {
        element.scrollIntoView({ behavior: "smooth" });
      }, 80);
    }
  };

  return (
    <div className="fixed top-0 left-0 right-0 z-40 flex justify-center px-4 transition-all duration-300">
      <nav
        className={`w-full transition-all duration-300 rounded-2xl md:rounded-full border border-card-border bg-nav-bg backdrop-blur-xl shadow-lg ${
          scrolled
            ? "max-w-4xl mt-3 py-2 px-5 shadow-[0_12px_36px_-10px_rgba(34,211,238,0.2)] border-primary/25"
            : "max-w-6xl mt-5 py-3.5 px-7"
        }`}
      >
        <div className="flex items-center justify-between h-10">
          {/* Logo / Monogram */}
          <a
            href="#home"
            className="flex items-center gap-2.5 group cursor-pointer"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick("#home");
            }}
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-primary/35 bg-primary/10 text-xs font-black text-primary transition-all duration-300 group-hover:scale-105 group-hover:bg-primary group-hover:text-primary-foreground group-hover:shadow-[0_0_16px_rgba(34,211,238,0.45)]">
              AT
            </span>
            <span className="text-base md:text-lg font-extrabold bg-gradient-to-r from-foreground via-primary to-accent bg-clip-text text-transparent group-hover:opacity-90 transition-opacity">
              Abhishek Tiwari
            </span>
          </a>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-4">
            <div className="flex items-center gap-1 rounded-full bg-card-surface/70 p-1 border border-card-border">
              {navItems.map((item) => {
                const isActive = activeSection === item.href;
                return (
                  <a
                    key={item.name}
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault();
                      handleLinkClick(item.href);
                    }}
                    className={`relative px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-colors duration-200 ${
                      isActive
                        ? "text-primary-foreground"
                        : "text-muted hover:text-foreground"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="activeNavPill"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        className="absolute inset-0 rounded-full bg-primary shadow-[0_0_18px_rgba(34,211,238,0.45)] -z-0"
                      />
                    )}
                    <span className="relative z-10">{item.name}</span>
                  </a>
                );
              })}
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-2.5 border-l border-card-border pl-4">
              <button
                onClick={toggleTheme}
                className="p-2 rounded-full border border-transparent hover:border-primary/30 hover:bg-card-surface transition-all cursor-pointer text-muted hover:text-primary"
                aria-label="Toggle Theme"
              >
                {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              <a
                href="/abhishek's_resume.pdf"
                download="abhishek's_resume.pdf"
                className="btn-shimmer flex items-center gap-1.5 px-4 py-2 text-[11px] font-bold rounded-full bg-primary hover:bg-primary-hover text-primary-foreground transition-all duration-200 shadow-[0_0_20px_-4px_rgba(34,211,238,0.5)]"
              >
                <FileDown className="w-3.5 h-3.5" />
                Resume
              </a>
            </div>
          </div>

          {/* Mobile menu trigger */}
          <div className="md:hidden flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="p-1.5 rounded-full hover:bg-card-surface transition-colors cursor-pointer text-muted hover:text-primary"
              aria-label="Toggle Theme"
            >
              {theme === "dark" ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
            </button>

            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-1.5 rounded-full hover:bg-card-surface transition-colors text-muted hover:text-primary cursor-pointer"
              aria-label="Toggle Menu"
            >
              {isOpen ? <X className="w-5.5 h-5.5" /> : <Menu className="w-5.5 h-5.5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu drawer */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="md:hidden overflow-hidden border-t border-card-border mt-3 pt-3 pb-2"
            >
              <div className="flex flex-col gap-1.5">
                {navItems.map((item) => {
                  const isActive = activeSection === item.href;
                  return (
                    <a
                      key={item.name}
                      href={item.href}
                      onClick={(e) => {
                        e.preventDefault();
                        handleLinkClick(item.href);
                      }}
                      className={`block px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                        isActive
                          ? "bg-primary/15 text-primary border border-primary/30"
                          : "text-foreground/80 hover:text-primary hover:bg-card-surface"
                      }`}
                    >
                      {item.name}
                    </a>
                  );
                })}
                <div className="pt-3 border-t border-card-border flex flex-col gap-2">
                  <a
                    href="/abhishek's_resume.pdf"
                    download="abhishek's_resume.pdf"
                    className="btn-shimmer flex items-center justify-center gap-1.5 w-full py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-xs text-center transition shadow-[0_0_20px_-4px_rgba(34,211,238,0.45)]"
                  >
                    <FileDown className="w-4 h-4" />
                    Download Resume
                  </a>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </div>
  );
}
