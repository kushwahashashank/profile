"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

export default function CustomCursor() {
  const reducedMotion = Boolean(useReducedMotion());
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [pressed, setPressed] = useState(false);

  const visibleRef = useRef(false);
  const hoveringRef = useRef(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const ringX = useSpring(mouseX, {
    stiffness: reducedMotion ? 2000 : 420,
    damping: reducedMotion ? 100 : 32,
    mass: 0.25,
  });
  const ringY = useSpring(mouseY, {
    stiffness: reducedMotion ? 2000 : 420,
    damping: reducedMotion ? 100 : 32,
    mass: 0.25,
  });

  useEffect(() => {
    const media = window.matchMedia("(hover: hover) and (pointer: fine)");
    const updateEnabled = () => setEnabled(media.matches);
    updateEnabled();
    media.addEventListener("change", updateEnabled);
    return () => media.removeEventListener("change", updateEnabled);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    function onMouseMove(e: MouseEvent) {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);

      if (!visibleRef.current) {
        visibleRef.current = true;
        setVisible(true);
      }

      const target = e.target as HTMLElement | null;
      const interactive = Boolean(
        target?.closest("a, button, [role='button'], input, textarea, select")
      );
      if (interactive !== hoveringRef.current) {
        hoveringRef.current = interactive;
        setHovering(interactive);
      }
    }

    function onMouseLeave() {
      visibleRef.current = false;
      setVisible(false);
    }

    function onMouseDown() {
      setPressed(true);
    }

    function onMouseUp() {
      setPressed(false);
    }

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);
    window.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseleave", onMouseLeave);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, [enabled, mouseX, mouseY]);

  if (!enabled) return null;

  const ringScale = pressed ? 0.8 : hovering ? 1.45 : 1;

  return (
    <>
      {/* Outer circle */}
      <motion.div
        aria-hidden="true"
        style={{
          x: ringX,
          y: ringY,
          translateX: "-50%",
          translateY: "-50%",
        }}
        animate={{
          scale: ringScale,
          opacity: visible ? 1 : 0,
        }}
        transition={{ duration: 0.16, ease: "easeOut" }}
        className={`pointer-events-none fixed left-0 top-0 z-[9999] h-8 w-8 rounded-full border-[1.5px] transition-colors duration-150 ${
          hovering
            ? "border-accent border-2"
            : "border-ink dark:border-ink/80"
        }`}
      />

      {/* Inner center point */}
      <motion.div
        aria-hidden="true"
        style={{
          x: mouseX,
          y: mouseY,
          translateX: "-50%",
          translateY: "-50%",
        }}
        animate={{
          scale: pressed ? 1.35 : hovering ? 0.85 : 1,
          opacity: visible ? 1 : 0,
        }}
        transition={{ duration: 0.12, ease: "easeOut" }}
        className={`pointer-events-none fixed left-0 top-0 z-[9999] h-1.5 w-1.5 rounded-full transition-colors duration-150 ${
          hovering ? "bg-accent" : "bg-ink"
        }`}
      />
    </>
  );
}
