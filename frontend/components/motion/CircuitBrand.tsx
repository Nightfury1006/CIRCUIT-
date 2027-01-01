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
  const iconSize = size === "sm" ? 30 : size === "lg" ? 42 : 34;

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
        <defs>
          <linearGradient id="logoGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#123B35" />
            <stop offset="100%" stopColor="#17243A" />
          </linearGradient>
        </defs>
        <rect
          x="1"
          y="1"
          width="38"
          height="38"
          rx="10"
          fill="url(#logoGrad)"
          stroke="#20B486"
          strokeOpacity="0.55"
          strokeWidth="1.2"
        />
        <path
          d="M20 8C26.6274 8 32 13.3726 32 20C32 23.5 30.5 26.65 28.1 28.85"
          stroke="#20B486"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M20 32C13.3726 32 8 26.6274 8 20C8 16.5 9.5 13.35 11.9 11.15"
          stroke="#C8F169"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <circle cx="20" cy="20" r="4.2" fill="#8BE0C1" fillOpacity="0.22" stroke="#8BE0C1" strokeWidth="1.4" />
        <circle cx="20" cy="20" r="1.8" fill="#C8F169" />
      </motion.svg>
      {showWordmark && (
        <div className="leading-none">
          <span
            className={cn(
              "font-display font-bold tracking-[-0.03em] text-basalt block",
              size === "sm" ? "text-[17px]" : size === "lg" ? "text-2xl" : "text-[19px]"
            )}
          >
            CIRCUIT
          </span>
          {subtitle && (
            <span className="font-mono text-[8.5px] uppercase tracking-[0.2em] text-moss block mt-0.5">
              Circular C&amp;D
            </span>
          )}
        </div>
      )}
    </div>
  );
}
