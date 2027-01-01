"use client";

import React from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

const STAGES = [
  { key: "waste", label: "Waste", code: "01", note: "Site pile logged" },
  { key: "sort", label: "Sort", code: "02", note: "AI class & grade" },
  { key: "recover", label: "Recover", code: "03", note: "Passport issued" },
  { key: "process", label: "Process", code: "04", note: "Crush / mill / clean" },
  { key: "reuse", label: "Reuse", code: "05", note: "Active site build" },
] as const;

export type CircularStageKey = (typeof STAGES)[number]["key"];

export function CircularFlowStrip({
  activeStage,
  counts,
  compact = false,
  className,
}: {
  activeStage?: CircularStageKey;
  counts?: Partial<Record<CircularStageKey, string>>;
  compact?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "border border-rule bg-alabaster rounded-xl overflow-x-auto shadow-[var(--shadow-paper)]",
        className
      )}
    >
      <div className="flex items-stretch min-w-[540px] divide-x divide-rule">
        {STAGES.map((st, idx) => {
          const isActive = activeStage === st.key;
          return (
            <div
              key={st.key}
              className={cn(
                "relative flex-1 flex items-center justify-between gap-2 transition-colors",
                compact ? "px-3 py-2.5" : "px-4 py-3",
                isActive ? "bg-moss-soft/80" : "hover:bg-sand/40"
              )}
            >
              {isActive && (
                <span className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-emerald to-lime" />
              )}
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-[9.5px] text-pebble">
                    {st.code}
                  </span>
                  <span
                    className={cn(
                      "font-mono text-[11px] uppercase tracking-[0.12em] font-semibold",
                      isActive ? "text-moss" : "text-basalt"
                    )}
                  >
                    {st.label}
                  </span>
                </div>
                {!compact && (
                  <div className="text-[11px] text-stone mt-0.5 truncate">
                    {counts?.[st.key] ?? st.note}
                  </div>
                )}
              </div>
              {idx < STAGES.length - 1 && (
                <ArrowRight className="h-3.5 w-3.5 text-rule-strong shrink-0" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
