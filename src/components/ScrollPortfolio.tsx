"use client";

import { ReactNode, useRef, useState } from "react";
import {
  cubicBezier,
  motion,
  MotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  CAPABILITIES,
  CHAPTER_LINKS,
  EXPERIENCE,
  getActiveChapter,
  PORTFOLIO_PROFILE,
  Project,
  PROJECTS,
  scrollToChapter,
} from "@/data/portfolio";
import {
  CARD_FIRST_PEAK,
  CARD_STEP,
  ProjectCardsStage,
  ProjectViewModal,
} from "@/components/ProjectCardsStage";
import { ScatterLineText, ScatterWord } from "@/components/ScatterText";
import PawProgress from "@/components/PawProgress";

const CHAPTER_EASE = cubicBezier(0.42, 0, 0.58, 1);

const keepGpuLayer = (_: unknown, generated: string) =>
  generated === "none" ? "translateZ(0)" : `translateZ(0) ${generated}`;

interface ChapterShellProps {
  progress: MotionValue<number>;
  enterStart: number;
  enterEnd: number;
  exitEnd: number;
  interactiveStart: number;
  interactiveEnd: number;
  isFirst?: boolean;
  isLast?: boolean;
  reducedMotion: boolean;
  children: ReactNode;
}

/**
 * Pure MotionValue-driven chapter container: arrives smoothly at (y: 0, scale: 1)
 * and holds that exact resting transform so word-scatter begins from zero offset.
 */
function ChapterShell({
  progress,
  enterStart,
  enterEnd,
  exitEnd,
  interactiveStart,
  interactiveEnd,
  isFirst = false,
  isLast = false,
  reducedMotion,
  children,
}: ChapterShellProps) {
  const scale = useTransform(
    progress,
    isFirst ? [0, 1] : [enterStart, enterEnd],
    isFirst || reducedMotion ? [1, 1] : [0.8, 1],
    { ease: CHAPTER_EASE }
  );

  const y = useTransform(
    progress,
    isFirst ? [0, 1] : [enterStart, enterEnd],
    isFirst || reducedMotion ? [0, 0] : [28, 0],
    { ease: CHAPTER_EASE }
  );

  const opacity = useTransform(
    progress,
    isFirst
      ? [0, exitEnd - 0.01, exitEnd + 0.01]
      : isLast
        ? [enterStart, enterEnd]
        : [enterStart, enterEnd, exitEnd - 0.01, exitEnd + 0.01],
    isFirst ? [1, 1, 0] : isLast ? [0, 1] : [0, 1, 1, 0],
    { ease: CHAPTER_EASE }
  );

  const pointerEvents = useTransform(progress, (v) =>
    v >= interactiveStart && v <= interactiveEnd ? "auto" : "none"
  );

  return (
    <motion.div
      style={{
        scale,
        y,
        opacity,
        pointerEvents,
        backfaceVisibility: "hidden",
      }}
      transformTemplate={keepGpuLayer}
      className="absolute inset-0 z-20 flex items-center justify-center px-6 sm:px-10 will-change-[transform,opacity]"
    >
      <div className="w-full max-w-4xl text-center">{children}</div>
    </motion.div>
  );
}

/** Isolated HUD so index state changes never re-render animated chapters. */
function ChapterHud({ progress }: { progress: MotionValue<number> }) {
  const [activeChapter, setActiveChapter] = useState(0);
  const [nearestCardIdx, setNearestCardIdx] = useState(0);

  useMotionValueEvent(progress, "change", (latest) => {
    const nextChapter = getActiveChapter(latest);
    if (nextChapter !== activeChapter) {
      setActiveChapter(nextChapter);
    }
    if (nextChapter === 2) {
      const nextCard = Math.min(
        PROJECTS.length - 1,
        Math.max(0, Math.round((latest - CARD_FIRST_PEAK) / CARD_STEP))
      );
      if (nextCard !== nearestCardIdx) {
        setNearestCardIdx(nextCard);
      }
    }
  });

  return (
    <>
      {activeChapter === 2 && (
        <div className="pointer-events-auto fixed bottom-6 left-1/2 z-40 -translate-x-1/2 font-mono text-xs tracking-[0.22em] text-inkSubtle">
          {PROJECTS[nearestCardIdx]?.index} /{" "}
          {String(PROJECTS.length).padStart(2, "0")}
        </div>
      )}

      <div className="pointer-events-auto fixed bottom-6 right-14 z-40 hidden sm:flex items-center gap-3 font-mono text-xs text-inkSubtle">
        {CHAPTER_LINKS.map((item, idx) => (
          <button
            key={item.label}
            type="button"
            onClick={() => scrollToChapter(item.fraction)}
            className={`transition-colors ${
              idx === activeChapter
                ? "text-accent font-semibold"
                : "text-inkSubtle hover:text-ink"
            }`}
          >
            0{idx + 1}
          </button>
        ))}
      </div>
    </>
  );
}

export default function ScrollPortfolio() {
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = Boolean(useReducedMotion());
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [copied, setCopied] = useState(false);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Immediate, velvety spring with zero idle dead-zone
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 75,
    damping: 22,
    mass: 0.35,
    restDelta: 0.0001,
  });

  // Subtle cue fades immediately on scroll
  const homeHintOpacity = useTransform(smoothProgress, [0, 0.03], [1, 0]);
  const homeHintY = useTransform(smoothProgress, [0, 0.05], [0, 60]);

  // Subtle 3D room depth advance across all sections
  const bgScale = useTransform(
    smoothProgress,
    [0, 1],
    reducedMotion ? [1, 1] : [1, 1.16]
  );

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(PORTFOLIO_PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures cleanly
    }
  }

  let homeOneIdx = 0;
  let homeTwoIdx = 100;

  return (
    <>
      <section
        ref={containerRef}
        data-scroll-portfolio
        className="relative h-[2600vh] w-full bg-paper"
        aria-label="Scroll-driven text and 3D paper card corridor portfolio"
      >
        <div
          className="sticky top-0 h-screen w-full overflow-hidden bg-paper"
          style={{ perspective: "1200px" }}
        >
          {/* Dual-tone 3D room backdrop scaling gently with scroll across all sections */}
          <motion.div
            aria-hidden="true"
            style={{ scale: bgScale }}
            transformTemplate={keepGpuLayer}
            className="pointer-events-none absolute inset-0 z-0 paper-depth-bg will-change-transform"
          />

          {/* Single background archival paper grain overlay */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 paper-grain"
          />

          {/* ============================================================
              CHAPTER 0: HOME TEXT 1 (Immediate scatter from scroll 0)
             ============================================================ */}
          <ChapterShell
            progress={smoothProgress}
            enterStart={0}
            enterEnd={0}
            exitEnd={0.11}
            interactiveStart={0}
            interactiveEnd={0.08}
            isFirst
            reducedMotion={reducedMotion}
          >
            <div className="text-center space-y-6">
              <h1 className="font-display text-3xl sm:text-4xl md:text-[2.85rem] font-bold leading-[1.22] tracking-tight text-ink">
                {PORTFOLIO_PROFILE.homeTextOne.lines.map((line, lineIdx) => (
                  <span
                    key={lineIdx}
                    className="flex flex-wrap items-center justify-center gap-x-[0.28em]"
                  >
                    {line.map((word, wordIdx) => {
                      const idx = homeOneIdx++;
                      return (
                        <ScatterWord
                          key={`h1-${lineIdx}-${wordIdx}`}
                          word={word}
                          lineIdx={lineIdx}
                          totalLines={PORTFOLIO_PROFILE.homeTextOne.lines.length}
                          wordIdx={wordIdx}
                          wordsInLine={line.length}
                          globalIdx={idx}
                          progress={smoothProgress}
                          exitStart={0}
                          exitEnd={0.11}
                          reducedMotion={reducedMotion}
                          accentWords={["Scroll", "part"]}
                        />
                      );
                    })}
                  </span>
                ))}
              </h1>

              <motion.div
                style={{ opacity: homeHintOpacity, y: homeHintY }}
                className="pt-4"
              >
                <button
                  type="button"
                  onClick={() => scrollToChapter(0.14)}
                  className="font-mono text-xs sm:text-sm tracking-[0.2em] text-inkSubtle hover:text-accent transition-colors"
                >
                  ↓ {PORTFOLIO_PROFILE.homeTextOne.hint}
                </button>
              </motion.div>
            </div>
          </ChapterShell>

          {/* ============================================================
              CHAPTER 1: HOME TEXT 2 (Continuous rise + immediate scatter)
             ============================================================ */}
          <ChapterShell
            progress={smoothProgress}
            enterStart={0.03}
            enterEnd={0.14}
            exitEnd={0.255}
            interactiveStart={0.08}
            interactiveEnd={0.24}
            reducedMotion={reducedMotion}
          >
            <div className="text-center space-y-5">
              <h2 className="font-display text-3xl sm:text-4xl md:text-[2.85rem] font-bold leading-[1.22] tracking-tight text-ink">
                {PORTFOLIO_PROFILE.homeTextTwo.lines.map((line, lineIdx) => (
                  <span
                    key={lineIdx}
                    className="flex flex-wrap items-center justify-center gap-x-[0.28em]"
                  >
                    {line.map((word, wordIdx) => {
                      const idx = homeTwoIdx++;
                      return (
                        <ScatterWord
                          key={`h2-${lineIdx}-${wordIdx}`}
                          word={word}
                          lineIdx={lineIdx}
                          totalLines={4}
                          wordIdx={wordIdx}
                          wordsInLine={line.length}
                          globalIdx={idx}
                          progress={smoothProgress}
                          exitStart={0.14}
                          exitEnd={0.255}
                          reducedMotion={reducedMotion}
                          accentWords={["Next.js", "spatial", "motion"]}
                        />
                      );
                    })}
                  </span>
                ))}
              </h2>

              <div className="text-base sm:text-lg text-inkMuted">
                <ScatterLineText
                  text={PORTFOLIO_PROFILE.homeTextTwo.subline}
                  lineIdx={3}
                  totalLines={4}
                  seedOffset={160}
                  progress={smoothProgress}
                  exitStart={0.14}
                  exitEnd={0.255}
                  reducedMotion={reducedMotion}
                  className="justify-center"
                />
              </div>
            </div>
          </ChapterShell>

          {/* ============================================================
              CHAPTER 2: 14 FLOATING 3D +Z PAPER CARDS
             ============================================================ */}
          <ProjectCardsStage
            progress={smoothProgress}
            selectedProjectId={selectedProject?.id ?? null}
            reducedMotion={reducedMotion}
            onSelectProject={setSelectedProject}
          />

          {/* ============================================================
              CHAPTER 3: CRAFT (Continuous rise + immediate scatter)
             ============================================================ */}
          <ChapterShell
            progress={smoothProgress}
            enterStart={0.595}
            enterEnd={0.69}
            exitEnd={0.795}
            interactiveStart={0.62}
            interactiveEnd={0.76}
            reducedMotion={reducedMotion}
          >
            <div className="text-center space-y-6">
              {CAPABILITIES.map((cap, cIdx) => (
                <div
                  key={cap.index}
                  className="flex flex-col items-center text-center space-y-1"
                >
                  <div className="flex flex-wrap items-baseline justify-center gap-x-2.5">
                    <span className="font-mono text-xs text-accentAlt">
                      <ScatterLineText
                        text={cap.index}
                        lineIdx={cIdx * 2}
                        totalLines={8}
                        seedOffset={430 + cIdx * 25}
                        progress={smoothProgress}
                        exitStart={0.69}
                        exitEnd={0.795}
                        reducedMotion={reducedMotion}
                        className="justify-center"
                      />
                    </span>
                    <h3 className="font-display text-xl sm:text-2xl font-semibold text-ink">
                      <ScatterLineText
                        text={cap.title}
                        lineIdx={cIdx * 2}
                        totalLines={8}
                        seedOffset={435 + cIdx * 25}
                        progress={smoothProgress}
                        exitStart={0.69}
                        exitEnd={0.795}
                        reducedMotion={reducedMotion}
                        className="justify-center"
                      />
                    </h3>
                  </div>
                  <p className="max-w-xl text-sm sm:text-base text-inkMuted">
                    <ScatterLineText
                      text={cap.summary}
                      lineIdx={cIdx * 2 + 1}
                      totalLines={8}
                      seedOffset={445 + cIdx * 25}
                      progress={smoothProgress}
                      exitStart={0.69}
                      exitEnd={0.795}
                      reducedMotion={reducedMotion}
                      className="justify-center"
                    />
                  </p>
                </div>
              ))}
            </div>
          </ChapterShell>

          {/* ============================================================
              CHAPTER 4: EXPERIENCE (Continuous rise + immediate scatter)
             ============================================================ */}
          <ChapterShell
            progress={smoothProgress}
            enterStart={0.735}
            enterEnd={0.84}
            exitEnd={0.945}
            interactiveStart={0.76}
            interactiveEnd={0.91}
            reducedMotion={reducedMotion}
          >
            <div className="text-center space-y-7">
              {EXPERIENCE.map((item, eIdx) => (
                <div
                  key={item.period}
                  className="flex flex-col items-center text-center space-y-1"
                >
                  <span className="font-mono text-xs text-accent">
                    <ScatterLineText
                      text={item.period}
                      lineIdx={eIdx * 2}
                      totalLines={6}
                      seedOffset={645 + eIdx * 28}
                      progress={smoothProgress}
                      exitStart={0.84}
                      exitEnd={0.945}
                      reducedMotion={reducedMotion}
                      className="justify-center"
                    />
                  </span>
                  <h3 className="font-display text-xl sm:text-2xl font-semibold text-ink">
                    <ScatterLineText
                      text={`${item.role} — ${item.company}`}
                      lineIdx={eIdx * 2}
                      totalLines={6}
                      seedOffset={630 + eIdx * 28}
                      progress={smoothProgress}
                      exitStart={0.84}
                      exitEnd={0.945}
                      reducedMotion={reducedMotion}
                      className="justify-center"
                    />
                  </h3>
                  <p className="max-w-xl text-sm sm:text-base text-inkMuted">
                    <ScatterLineText
                      text={item.summary}
                      lineIdx={eIdx * 2 + 1}
                      totalLines={6}
                      seedOffset={652 + eIdx * 28}
                      progress={smoothProgress}
                      exitStart={0.84}
                      exitEnd={0.945}
                      reducedMotion={reducedMotion}
                      className="justify-center"
                    />
                  </p>
                </div>
              ))}
            </div>
          </ChapterShell>

          {/* ============================================================
              CHAPTER 5: CONTACT
             ============================================================ */}
          <ChapterShell
            progress={smoothProgress}
            enterStart={0.885}
            enterEnd={1}
            exitEnd={1}
            interactiveStart={0.91}
            interactiveEnd={1}
            isLast
            reducedMotion={reducedMotion}
          >
            <div className="text-center space-y-6">
              <h2 className="font-display text-3xl sm:text-4xl md:text-[2.85rem] font-bold leading-[1.22] tracking-tight text-ink">
                {PORTFOLIO_PROFILE.contact.headlineLines.map((line, idx) => (
                  <span key={idx} className="block">
                    {line.join(" ")}
                  </span>
                ))}
              </h2>

              <p className="mx-auto max-w-xl text-base sm:text-lg text-inkMuted leading-relaxed">
                {PORTFOLIO_PROFILE.contact.note}
              </p>

              <div className="pt-2 space-y-4">
                <div>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="font-mono text-base sm:text-lg text-ink underline decoration-accent/70 underline-offset-4 hover:text-accent transition-colors"
                  >
                    {PORTFOLIO_PROFILE.email}
                  </button>
                  {copied && (
                    <span className="ml-3 font-mono text-xs text-accent">
                      copied
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-center gap-6 font-mono text-xs sm:text-sm text-inkMuted">
                  {PORTFOLIO_PROFILE.contact.socials.map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-ink transition-colors"
                    >
                      {social.label} ↗
                    </a>
                  ))}
                </div>

                <div className="pt-4">
                  <button
                    type="button"
                    onClick={() => scrollToChapter(0)}
                    className="font-mono text-xs sm:text-sm tracking-widest text-inkSubtle hover:text-accent transition-colors"
                  >
                    ↑ replay from start
                  </button>
                </div>
              </div>
            </div>
          </ChapterShell>

          <ChapterHud progress={smoothProgress} />
          <PawProgress progress={smoothProgress} />
        </div>
      </section>

      {/* Project Detail View Screen Popup */}
      <ProjectViewModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onNavigate={setSelectedProject}
      />
    </>
  );
}
