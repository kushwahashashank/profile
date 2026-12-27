"use client";

import { useEffect, useRef } from "react";
import {
  AnimatePresence,
  motion,
  MotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import { Project, PROJECTS } from "@/data/portfolio";

interface CorridorSlot {
  vw: number;
  vh: number;
}

// 14 upright vertical slots spread across the full viewport width & height
const CORRIDOR_SLOTS: CorridorSlot[] = [
  { vw: -33, vh: -18 },
  { vw: 32, vh: 16 },
  { vw: -8, vh: 24 },
  { vw: 26, vh: -22 },
  { vw: -34, vh: 20 },
  { vw: 12, vh: -6 },
  { vw: -20, vh: -24 },
  { vw: 34, vh: -4 },
  { vw: -28, vh: 4 },
  { vw: 16, vh: 24 },
  { vw: 2, vh: -22 },
  { vw: -14, vh: 12 },
  { vw: 30, vh: -16 },
  { vw: -32, vh: -8 },
];

export const CARD_STEP = 0.02;
export const CARD_FIRST_PEAK = 0.315;

interface PaperCardItemProps {
  project: Project;
  index: number;
  progress: MotionValue<number>;
  clothSwingX: MotionValue<number>;
  clothSwayZ: MotionValue<number>;
  isSelected: boolean;
  reducedMotion: boolean;
  onSelect: (project: Project) => void;
}

function buildCurvedCardPath(bend: number, wind: number): string {
  const w = 232;
  const h = 316;

  // Negative bend flares bottom wider/lower (+Z toward viewer); positive curves away
  const botSide = -bend * 0.55;
  const botShift = -bend * 0.28;
  const botCenter = -bend * 0.95;
  const sideMid = -bend * 0.18;

  const leftBotX = -botSide + wind * 0.7;
  const rightBotX = w + botSide + wind * 0.7;
  const botY = h + botShift;

  const leftCtrlX = -sideMid + wind;
  const rightCtrlX = w + sideMid + wind;
  const midY = h * 0.54;

  return [
    "M 0 0",
    `L ${w} 0`,
    `Q ${rightCtrlX} ${midY} ${rightBotX} ${botY}`,
    `Q ${w / 2 + wind * 0.5} ${h + botCenter} ${leftBotX} ${botY}`,
    `Q ${leftCtrlX} ${midY} 0 0`,
    "Z",
  ].join(" ");
}

function PaperCardItem({
  project,
  index,
  progress,
  clothSwingX,
  clothSwayZ,
  isSelected,
  reducedMotion,
  onSelect,
}: PaperCardItemProps) {
  const slot = CORRIDOR_SLOTS[index % CORRIDOR_SLOTS.length];
  const peak = CARD_FIRST_PEAK + index * CARD_STEP;

  const stops = [
    peak - 0.17,
    peak - 0.115,
    peak - 0.055,
    peak,
    peak + 0.014,
    peak + 0.042,
  ];

  const z = useTransform(
    progress,
    stops,
    reducedMotion ? [0, 0, 0, 0, 0, 0] : [-3600, -2550, -1350, 30, 310, 720]
  );

  const opacity = useTransform(
    progress,
    stops,
    reducedMotion ? [0, 0, 0, 1, 1, 0] : [0, 0.38, 0.84, 1, 0.72, 0]
  );

  // Pure MotionValue pointer-events toggle — zero React re-renders during scroll
  const pointerEvents = useTransform(progress, (v) =>
    v >= peak - 0.155 && v <= peak + 0.028 ? "auto" : "none"
  );

  // Unified single-card 3D cloth/paper swing & real Bézier edge curvature
  const weightFactor = 0.85 + (index % 4) * 0.1;
  const sideDir = index % 2 === 0 ? 1 : -1;

  const cardSwingX = useTransform(clothSwingX, (v) =>
    reducedMotion ? 0 : v * weightFactor * 0.85
  );
  const cardCurveY = useTransform(clothSwayZ, (v) =>
    reducedMotion ? 0 : v * sideDir * 0.9
  );
  const curvedPath = useTransform([clothSwingX, clothSwayZ], ([swing, sway]) => {
    if (reducedMotion) return buildCurvedCardPath(0, 0);
    const b = Math.max(-28, Math.min(28, (swing as number) * weightFactor));
    const w = Math.max(-14, Math.min(14, (sway as number) * sideDir * 1.4));
    return buildCurvedCardPath(b, w);
  });
  const bendShade = useTransform(clothSwingX, (v) =>
    reducedMotion ? 0 : Math.min(0.16, Math.abs(v) * 0.0045)
  );
  const gradId = `card-shade-${project.id}`;

  return (
    <div
      style={{
        left: reducedMotion ? "50%" : `${50 + slot.vw}%`,
        top: reducedMotion ? "50%" : `${50 + slot.vh}%`,
        zIndex: (PROJECTS.length - index) * 10,
        transformStyle: "preserve-3d",
      }}
      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 hover:!z-[999]"
    >
      <motion.div
        style={{
          z,
          opacity,
          pointerEvents,
          transformStyle: "preserve-3d",
        }}
        className="will-change-transform"
      >
        <motion.div
          style={{
            rotateX: cardSwingX,
            rotateY: cardCurveY,
            transformOrigin: "50% 0%",
            transformPerspective: 900,
            transformStyle: "preserve-3d",
          }}
          className="will-change-transform"
        >
          <motion.button
            type="button"
            onClick={() => onSelect(project)}
            whileHover={reducedMotion ? undefined : { scale: 1.05, y: -5 }}
            whileTap={reducedMotion ? undefined : { scale: 0.98 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            aria-label={`Open details for ${project.title}`}
            className="group relative flex h-[236px] w-[172px] sm:h-[316px] sm:w-[232px] cursor-pointer flex-col justify-between p-4 sm:p-6 text-center shadow-none focus:outline-none"
          >
            {/* Unified curved paper SVG sheet + border */}
            <svg
              viewBox="0 0 232 316"
              preserveAspectRatio="none"
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 h-full w-full overflow-visible transition-colors duration-150 ${
                isSelected
                  ? "text-accent"
                  : "text-ink/25 group-hover:text-accent"
              }`}
            >
              <defs>
                <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#000000" stopOpacity="0" />
                  <stop offset="55%" stopColor="#000000" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#000000" stopOpacity="0.7" />
                </linearGradient>
              </defs>

              <motion.path
                d={curvedPath}
                fill="var(--paper-bg)"
                stroke="currentColor"
                strokeWidth={isSelected ? 2 : 1.25}
                vectorEffect="non-scaling-stroke"
                className={isSelected ? "" : "group-hover:[stroke-width:2]"}
              />
              <motion.path
                d={curvedPath}
                fill={`url(#${gradId})`}
                style={{ opacity: bendShade }}
              />
            </svg>

            {/* Top index & year */}
            <div className="relative z-10 flex flex-col items-center gap-1 border-b border-ink/10 pb-2.5 sm:pb-3">
              <span className="font-mono text-[11px] sm:text-xs tracking-[0.24em] text-accent">
                {project.index} / {project.year}
              </span>
              <span className="font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.18em] text-inkSubtle">
                {project.category}
              </span>
            </div>

            {/* Center title & summary */}
            <div className="relative z-10 my-auto flex flex-col items-center space-y-2 py-2">
              <h3 className="font-display text-lg sm:text-2xl font-bold leading-tight tracking-tight text-ink group-hover:text-accent transition-colors">
                {project.title}
              </h3>

              <p className="text-[11px] sm:text-[13px] leading-relaxed text-inkMuted line-clamp-3">
                {project.summary}
              </p>
            </div>

            {/* Bottom stack & click prompt */}
            <div className="relative z-10 flex flex-col items-center gap-1.5 border-t border-ink/10 pt-2.5 sm:pt-3">
              <p className="font-mono text-[9px] sm:text-[10px] text-inkSubtle">
                {project.stack}
              </p>

              <span className="inline-flex items-center gap-1 font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.18em] text-accentAlt group-hover:text-accent transition-colors">
                View Project
                <ArrowUpRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>
          </motion.button>
        </motion.div>
      </motion.div>
    </div>
  );
}

interface ProjectCardsStageProps {
  progress: MotionValue<number>;
  selectedProjectId: string | null;
  reducedMotion: boolean;
  onSelectProject: (project: Project) => void;
}

export function ProjectCardsStage({
  progress,
  selectedProjectId,
  reducedMotion,
  onSelectProject,
}: ProjectCardsStageProps) {
  const deckOpacity = useTransform(
    progress,
    [0.24, 0.285, 0.59, 0.63],
    [0, 1, 1, 0]
  );

  const deckPointerEvents = useTransform(progress, (v) =>
    v >= 0.25 && v <= 0.615 ? "auto" : "none"
  );

  // Use raw pixel scrollY velocity so hanging cloth swings strongly regardless of page height
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const rawSwingX = useTransform(
    scrollVelocity,
    [-1400, 0, 1400],
    [36, 0, -36]
  );
  const rawSwayZ = useTransform(
    scrollVelocity,
    [-1400, 0, 1400],
    [7, 0, -7]
  );
  const clothSwingX = useSpring(rawSwingX, {
    stiffness: 68,
    damping: 8,
    mass: 0.7,
  });
  const clothSwayZ = useSpring(rawSwayZ, {
    stiffness: 58,
    damping: 7.5,
    mass: 0.75,
  });

  return (
    <motion.div
      style={{
        opacity: deckOpacity,
        pointerEvents: deckPointerEvents,
        perspective: "1050px",
        transformStyle: "preserve-3d",
      }}
      className="absolute inset-0 z-20 will-change-[opacity]"
    >
      {PROJECTS.map((project, idx) => (
        <PaperCardItem
          key={project.id}
          project={project}
          index={idx}
          progress={progress}
          clothSwingX={clothSwingX}
          clothSwayZ={clothSwayZ}
          isSelected={selectedProjectId === project.id}
          reducedMotion={reducedMotion}
          onSelect={onSelectProject}
        />
      ))}
    </motion.div>
  );
}

interface ProjectViewModalProps {
  project: Project | null;
  onClose: () => void;
  onNavigate: (project: Project) => void;
}

export function ProjectViewModal({
  project,
  onClose,
  onNavigate,
}: ProjectViewModalProps) {
  const modalScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!project) return;

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [project, onClose]);

  useEffect(() => {
    if (project && modalScrollRef.current) {
      modalScrollRef.current.scrollTop = 0;
    }
  }, [project]);

  const currentIdx = project
    ? PROJECTS.findIndex((p) => p.id === project.id)
    : -1;
  const prevProject =
    currentIdx >= 0
      ? PROJECTS[(currentIdx - 1 + PROJECTS.length) % PROJECTS.length]
      : null;
  const nextProject =
    currentIdx >= 0 ? PROJECTS[(currentIdx + 1) % PROJECTS.length] : null;

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 dark:bg-black/75 p-4 sm:p-6 backdrop-blur-sm"
        >
          <motion.div
            ref={modalScrollRef}
            key={project.id}
            initial={{ opacity: 0, scale: 0.9, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 14 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            onWheel={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-view-title"
            className="relative max-h-[88vh] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-none border-2 border-accent paper-surface p-7 sm:p-11 text-center shadow-none"
          >
            {/* Paper grain overlay */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 paper-grain"
            />

            <div className="relative z-10 space-y-6">
              {/* Top Bar */}
              <div className="flex items-center justify-between border-b border-ink/10 pb-4">
                <span className="font-mono text-xs uppercase tracking-[0.22em] text-accent">
                  {project.index} / {project.category} • {project.year}
                </span>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close project view"
                  className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-inkMuted hover:text-accent transition-colors"
                >
                  <span>Close</span>
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Header */}
              <div className="space-y-2 pt-1">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-inkSubtle">
                  {project.role}
                </p>
                <h2
                  id="project-view-title"
                  className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink"
                >
                  {project.title}
                </h2>
                <p className="mx-auto max-w-2xl text-base sm:text-lg leading-relaxed text-inkMuted pt-2">
                  {project.description}
                </p>
              </div>

              {/* Impact */}
              <div className="mx-auto max-w-xl border-y border-ink/10 py-4 space-y-1">
                <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-inkSubtle">
                  Outcome &amp; Impact
                </p>
                <p className="text-sm sm:text-base font-medium text-accent">
                  {project.impact}
                </p>
              </div>

              {/* Highlights */}
              <div className="mx-auto max-w-xl space-y-2.5">
                <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-inkSubtle">
                  Key Highlights
                </p>
                <ul className="space-y-2 text-sm sm:text-base text-inkMuted">
                  {project.highlights.map((item) => (
                    <li key={item}>— {item}</li>
                  ))}
                </ul>
              </div>

              {/* Tags */}
              <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 font-mono text-xs text-inkSubtle">
                {project.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>

              {/* Links & Navigation */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-ink/10 pt-5">
                <div className="flex items-center gap-5 font-mono text-xs">
                  {prevProject && (
                    <button
                      type="button"
                      onClick={() => onNavigate(prevProject)}
                      className="inline-flex items-center gap-1.5 text-inkMuted hover:text-accent transition-colors"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      Prev ({prevProject.index})
                    </button>
                  )}
                  {nextProject && (
                    <button
                      type="button"
                      onClick={() => onNavigate(nextProject)}
                      className="inline-flex items-center gap-1.5 text-inkMuted hover:text-accent transition-colors"
                    >
                      Next ({nextProject.index})
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-5 font-mono text-xs uppercase tracking-wider">
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-inkMuted hover:text-ink transition-colors"
                  >
                    Source Code
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-accent font-semibold underline decoration-accent/50 underline-offset-4 hover:opacity-80 transition-opacity"
                  >
                    Live Preview
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
