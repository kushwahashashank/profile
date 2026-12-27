"use client";

import { useEffect, useState } from "react";
import { useMotionValueEvent, useScroll } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import {
  CHAPTER_LINKS,
  getActiveChapter,
  scrollToChapter,
} from "@/data/portfolio";

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem("theme");
    const dark = saved === "dark";
    document.documentElement.classList.toggle("dark", dark);
    setIsDark(dark);
    setMounted(true);
  }, []);

  function toggleTheme() {
    const nextDark = !isDark;
    setIsDark(nextDark);
    document.documentElement.classList.toggle("dark", nextDark);
    window.localStorage.setItem("theme", nextDark ? "dark" : "light");
  }

  const { scrollYProgress } = useScroll();

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const next = getActiveChapter(latest);
    if (next !== activeIdx) {
      setActiveIdx(next);
    }
  });

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <nav
        aria-label="Primary navigation"
        className="relative mx-auto flex max-w-6xl items-center justify-center px-6 py-5 sm:px-10"
      >
        {/* Centered desktop pure-text navigation */}
        <ul className="hidden md:flex items-center justify-center gap-7">
          {CHAPTER_LINKS.map((item, idx) => {
            const isActive = idx === activeIdx;
            return (
              <li key={item.label}>
                <button
                  type="button"
                  onClick={() => scrollToChapter(item.fraction)}
                  className={`font-mono text-xs tracking-wider transition-colors ${
                    isActive
                      ? "text-accent font-semibold"
                      : "text-inkSubtle hover:text-ink"
                  }`}
                >
                  {item.label}
                </button>
              </li>
            );
          })}
        </ul>

        {/* Centered mobile text menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden font-mono text-xs tracking-wider text-inkMuted hover:text-accent transition-colors"
        >
          {mobileOpen ? "Close" : "Menu"}
        </button>

        {/* Top-right Sun / Moon dark mode toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={isDark ? "Switch to paper light mode" : "Switch to dark mode"}
          title={isDark ? "Paper light mode" : "Dark mode"}
          className="absolute right-6 sm:right-10 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full text-inkMuted hover:text-accent transition-colors"
        >
          {mounted ? (
            isDark ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </button>
      </nav>

      {/* Mobile text-only menu */}
      {mobileOpen && (
        <div className="md:hidden bg-paper/95 px-6 pb-6 pt-2 backdrop-blur-md">
          <ul className="flex flex-col items-center gap-3">
            {CHAPTER_LINKS.map((item, idx) => (
              <li key={item.label}>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    scrollToChapter(item.fraction);
                  }}
                  className={`font-mono text-sm tracking-wider ${
                    idx === activeIdx ? "text-accent font-semibold" : "text-inkMuted"
                  }`}
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
