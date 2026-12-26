"use client";

import {
  motion,
  MotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";

interface PawPrintSvgProps {
  className?: string;
}

function PawPrintSvg({ className = "h-3.5 w-3.5" }: PawPrintSvgProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      {/* Four toe pads */}
      <ellipse
        cx="6.2"
        cy="8.2"
        rx="1.75"
        ry="2.3"
        transform="rotate(-16 6.2 8.2)"
      />
      <ellipse
        cx="9.9"
        cy="5.6"
        rx="1.65"
        ry="2.35"
        transform="rotate(-5 9.9 5.6)"
      />
      <ellipse
        cx="14.1"
        cy="5.6"
        rx="1.65"
        ry="2.35"
        transform="rotate(5 14.1 5.6)"
      />
      <ellipse
        cx="17.8"
        cy="8.2"
        rx="1.75"
        ry="2.3"
        transform="rotate(16 17.8 8.2)"
      />
      {/* Main central pad */}
      <path d="M12 10.2 C9.2 10.2, 6.8 12.8, 7.2 15.6 C7.5 17.4, 9.2 18.2, 10.8 17.6 C11.6 17.3, 12.4 17.3, 13.2 17.6 C14.8 18.2, 16.5 17.4, 16.8 15.6 C17.2 12.8, 14.8 10.2, 12 10.2 Z" />
    </svg>
  );
}

const TRAIL_MARK_COUNT = 34;

interface StampedMarkProps {
  index: number;
  total: number;
  progress: MotionValue<number>;
  reducedMotion: boolean;
}

function StampedMark({
  index,
  total,
  progress,
  reducedMotion,
}: StampedMarkProps) {
  const isLeft = index % 2 === 0;
  // Span from bottom-right (0.04) up to top-right (0.94)
  const markPos = 0.04 + (index / (total - 1)) * 0.9;
  const topPercent = `${(1 - markPos) * 100}%`;

  const opacity = useTransform(
    progress,
    [Math.max(0, markPos - 0.02), markPos],
    [0, 0.65],
  );

  const scale = useTransform(
    progress,
    [Math.max(0, markPos - 0.02), markPos],
    reducedMotion ? [1, 1] : [0.7, 1],
  );

  return (
    <motion.div
      style={{
        top: topPercent,
        opacity,
        scale,
        x: isLeft ? -5 : 5,
        rotate: isLeft ? -8 : 8,
      }}
      className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 text-ink"
    >
      <PawPrintSvg className="h-3.5 w-3.5" />
    </motion.div>
  );
}

interface PawProgressProps {
  progress: MotionValue<number>;
}

/**
 * Displays a trail of 34 stamped ink paw-print marks along the right edge
 * from bottom-right to top-right as you scroll.
 */
export default function PawProgress({ progress }: PawProgressProps) {
  const reducedMotion = Boolean(useReducedMotion());

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed right-3.5 sm:right-5 top-[76px] bottom-10 z-40 w-9"
    >
      {Array.from({ length: TRAIL_MARK_COUNT }, (_, idx) => (
        <StampedMark
          key={idx}
          index={idx}
          total={TRAIL_MARK_COUNT}
          progress={progress}
          reducedMotion={reducedMotion}
        />
      ))}
    </div>
  );
}
