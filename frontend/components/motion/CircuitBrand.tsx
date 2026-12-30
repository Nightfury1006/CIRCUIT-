"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface CircuitLogoProps {
  className?: string;
  showWordmark?: boolean;
  subtitle?: boolean;
  size?: "sm" | "md" | "lg";
}

export function CircuitLogo({
  className,
  showWordmark = true,
  subtitle = false,
  size = "md",
}: CircuitLogoProps) {
  const iconSize = size === "sm" ? 28 : size === "lg" ? 42 : 34;

  return (
    <div className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <motion.svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        whileHover={{ rotate: 90 }}
        transition={{ type: "spring", stiffness: 220, damping: 20 }}
        className="shrink-0"
      >
        <rect
          x="1.5"
          y="1.5"
          width="37"
          height="37"
          rx="10"
          fill="#FCFBF8"
          stroke="#1E1D1A"
          strokeWidth="1.5"
        />
        {/* Outer circular reuse arc — Moss */}
        <path
          d="M20 7.5C26.9036 7.5 32.5 13.0964 32.5 20C32.5 23.62 30.96 26.88 28.5 29.16"
          stroke="#285643"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        {/* Return brick arc — Terracotta */}
        <path
          d="M20 32.5C13.0964 32.5 7.5 26.9036 7.5 20C7.5 16.38 9.04 13.12 11.5 10.84"
          stroke="#C44A2D"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        {/* Calibration reticle cube in center */}
        <rect
          x="15.5"
          y="15.5"
          width="9"
          height="9"
          rx="1.5"
          stroke="#1E1D1A"
          strokeWidth="1.5"
          transform="rotate(45 20 20)"
        />
        <circle cx="20" cy="20" r="2" fill="#C78926" />
        {/* Tiny directional nodes */}
        <circle cx="28.5" cy="29.16" r="1.8" fill="#285643" />
        <circle cx="11.5" cy="10.84" r="1.8" fill="#C44A2D" />
      </motion.svg>
      {showWordmark && (
        <div className="leading-none">
          <span
            className={cn(
              "font-serif font-semibold tracking-[-0.03em] text-basalt block",
              size === "sm" ? "text-lg" : size === "lg" ? "text-2xl" : "text-xl"
            )}
          >
            CIRCUIT
          </span>
          {subtitle && (
            <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-stone block mt-0.5">
              Material Intelligence
            </span>
          )}
        </div>
      )}
    </div>
  );
}
