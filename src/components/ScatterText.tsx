"use client";

import { cubicBezier, motion, MotionValue, useTransform } from "framer-motion";

const SCATTER_EASE = cubicBezier(0.42, 0, 0.58, 1);

const keepGpuLayer = (_: unknown, generated: string) =>
  generated === "none" ? "translateZ(0)" : `translateZ(0) ${generated}`;

interface ScatterWordProps {
  word: string;
  lineIdx: number;
  totalLines: number;
  wordIdx: number;
  wordsInLine: number;
  globalIdx: number;
  progress: MotionValue<number>;
  exitStart: number;
  exitEnd: number;
  reducedMotion: boolean;
  accentWords?: string[];
  className?: string;
}

/**
 * Renders a single word that scatters outward in a 360-degree radial trajectory
 * and fades out across [exitStart, exitEnd] of scroll progress.
 */
export function ScatterWord({
  word,
  lineIdx,
  totalLines,
  wordIdx,
  wordsInLine,
  globalIdx,
  progress,
  exitStart,
  exitEnd,
  reducedMotion,
  accentWords = [],
  className = "",
}: ScatterWordProps) {
  let nx = wordsInLine > 1 ? (wordIdx / (wordsInLine - 1)) * 2 - 1 : 0;
  let ny = totalLines > 1 ? (lineIdx / (totalLines - 1)) * 2 - 1 : 0;

  // Ensure dead-center words pick a decisive outward angle
  if (Math.abs(nx) < 0.16 && Math.abs(ny) < 0.16) {
    nx = globalIdx % 2 === 0 ? -0.65 : 0.65;
    ny = lineIdx <= Math.floor(totalLines / 2) ? -0.85 : 0.85;
  }

  const jitter = (((globalIdx * 37) % 11) - 5) * 0.06;
  const angle = Math.atan2(ny * 1.15, nx) + jitter;

  const horizontalMag = 460 + ((globalIdx * 53) % 200);
  const verticalMag = 320 + ((globalIdx * 37) % 160);

  const targetX = reducedMotion ? 0 : Math.cos(angle) * horizontalMag;
  const targetY = reducedMotion ? -14 : Math.sin(angle) * verticalMag;
  const targetRotate = reducedMotion
    ? 0
    : (globalIdx % 2 === 0 ? 1 : -1) * (6 + ((globalIdx * 13) % 12));
  const targetScale = reducedMotion ? 1 : 1.04 + (globalIdx % 3) * 0.06;

  const span = exitEnd - exitStart;
  const wordStagger = (((globalIdx * 13) % 4) / 4) * (span * 0.04);
  const start = exitStart + wordStagger;
  const end = Math.min(exitEnd, start + span * 0.96);
  const mid = start + (end - start) * 0.55;

  const x = useTransform(progress, [start, end], [0, targetX], {
    ease: SCATTER_EASE,
  });
  const y = useTransform(progress, [start, end], [0, targetY], {
    ease: SCATTER_EASE,
  });
  const rotate = useTransform(progress, [start, end], [0, targetRotate], {
    ease: SCATTER_EASE,
  });
  const scale = useTransform(progress, [start, end], [1, targetScale], {
    ease: SCATTER_EASE,
  });
  const opacity = useTransform(progress, [start, mid, end], [1, 0.85, 0], {
    ease: SCATTER_EASE,
  });

  const normalized = word.replace(/[.,!?]/g, "").toLowerCase();
  const isAccent = accentWords.some((a) => a.toLowerCase() === normalized);

  return (
    <motion.span
      style={{ x, y, rotate, scale, opacity, backfaceVisibility: "hidden" }}
      transformTemplate={keepGpuLayer}
      className={`inline-block will-change-[transform,opacity] select-none ${
        isAccent ? "text-accent" : ""
      } ${className}`}
    >
      {word}
    </motion.span>
  );
}

interface ScatterLineTextProps {
  text: string;
  lineIdx: number;
  totalLines: number;
  seedOffset: number;
  progress: MotionValue<number>;
  exitStart: number;
  exitEnd: number;
  reducedMotion: boolean;
  accentWords?: string[];
  className?: string;
}

/**
 * Splits a plain string into words and scatters every word radially on scroll.
 */
export function ScatterLineText({
  text,
  lineIdx,
  totalLines,
  seedOffset,
  progress,
  exitStart,
  exitEnd,
  reducedMotion,
  accentWords = [],
  className = "",
}: ScatterLineTextProps) {
  const words = text.trim().split(/\s+/);
  return (
    <span className={`inline-flex flex-wrap gap-x-[0.28em] gap-y-0.5 ${className}`}>
      {words.map((word, wordIdx) => (
        <ScatterWord
          key={`${seedOffset}-${wordIdx}-${word}`}
          word={word}
          lineIdx={lineIdx}
          totalLines={totalLines}
          wordIdx={wordIdx}
          wordsInLine={words.length}
          globalIdx={seedOffset + wordIdx}
          progress={progress}
          exitStart={exitStart}
          exitEnd={exitEnd}
          reducedMotion={reducedMotion}
          accentWords={accentWords}
        />
      ))}
    </span>
  );
}
