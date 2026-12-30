"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useInView,
  useSpring,
  useTransform,
  type HTMLMotionProps,
} from "framer-motion";
import { cn } from "@/lib/utils";

export const ARCH_EASE = [0.22, 1, 0.36, 1] as const;

interface DraftRevealProps extends HTMLMotionProps<"div"> {
  delay?: number;
  y?: number;
  children: React.ReactNode;
}

/**
 * Architectural drafting reveal — calm, precise, weighted settle.
 */
export function DraftReveal({
  delay = 0,
  y = 22,
  className,
  children,
  ...rest
}: DraftRevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.65, delay, ease: ARCH_EASE }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/**
 * Animated horizontal drafting hairline rule that draws left-to-right.
 */
export function ArchitecturalRule({
  className,
  delay = 0,
}: {
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.9, delay, ease: ARCH_EASE }}
      style={{ originX: 0 }}
      className={cn("h-px w-full bg-rule", className)}
    />
  );
}

/**
 * Crisp tabular odometer counter driven by spring physics when scrolled into view.
 */
export function AnimatedCounter({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  className,
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: "some" });
  const spring = useSpring(0, { stiffness: 68, damping: 20, mass: 0.8 });
  const display = useTransform(spring, (latest) =>
    `${prefix}${latest.toFixed(decimals)}${suffix}`
  );
  const [text, setText] = useState(`${prefix}${(0).toFixed(decimals)}${suffix}`);

  useEffect(() => {
    if (inView) {
      spring.set(value);
    }
  }, [inView, value, spring]);

  useEffect(() => {
    return display.on("change", (v) => setText(v));
  }, [display]);

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {text}
    </span>
  );
}

/**
 * Monospace editorial eyebrow label with architectural index mark.
 */
export function Eyebrow({
  index,
  children,
  className,
}: {
  index?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-stone",
        className
      )}
    >
      {index && (
        <span className="inline-flex items-center justify-center rounded border border-rule-strong bg-alabaster px-1.5 py-0.5 text-[10px] text-basalt">
          {index}
        </span>
      )}
      <span>{children}</span>
    </div>
  );
}

/**
 * Subtle rotating brass calibration reticle decoration.
 */
export function CalibrationReticle({
  size = 180,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 180 180"
      fill="none"
      className={cn("pointer-events-none select-none animate-slow-spin", className)}
    >
      <circle
        cx="90"
        cy="90"
        r="86"
        stroke="#C2B8A6"
        strokeWidth="1"
        strokeDasharray="4 6"
      />
      <circle cx="90" cy="90" r="62" stroke="#D8D1C4" strokeWidth="1" />
      <circle
        cx="90"
        cy="90"
        r="38"
        stroke="#285643"
        strokeOpacity="0.35"
        strokeWidth="1"
        strokeDasharray="2 4"
      />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <line
          key={deg}
          x1="90"
          y1="4"
          x2="90"
          y2={deg % 90 === 0 ? "18" : "11"}
          stroke="#736D62"
          strokeWidth={deg % 90 === 0 ? "1.2" : "0.8"}
          transform={`rotate(${deg} 90 90)`}
        />
      ))}
    </svg>
  );
}
