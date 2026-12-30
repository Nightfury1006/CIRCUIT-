"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, CheckCircle2, Eye, Layers, ScanLine } from "lucide-react";
import type { AiAnalysis, MaterialClass, MaterialDetection } from "@/types";
import { MATERIAL_CATALOG, PRIMARY_8_CLASSES } from "@/lib/calculations";
import { cn } from "@/lib/utils";

interface SegmentationCanvasProps {
  analysis: AiAnalysis;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  showMasks?: boolean;
  showBoxes?: boolean;
  showLabels?: boolean;
  showCalibration?: boolean;
  scanning?: boolean;
  compact?: boolean;
}

function polygonToPoints(polygon: Array<[number, number]>): string {
  return polygon.map(([x, y]) => `${x},${y}`).join(" ");
}

function polygonCentroid(polygon: Array<[number, number]>): [number, number] {
  const n = polygon.length || 1;
  const sumX = polygon.reduce((s, p) => s + p[0], 0);
  const sumY = polygon.reduce((s, p) => s + p[1], 0);
  return [sumX / n, sumY / n];
}

export function SegmentationCanvas({
  analysis,
  selectedId,
  onSelect,
  showMasks = true,
  showBoxes = false,
  showLabels = true,
  showCalibration = true,
  scanning = false,
  compact = false,
}: SegmentationCanvasProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const activeId = hoveredId ?? selectedId;

  const isCheckerboard = analysis.calibrationMethod === "reference_marker";
  const isRangePole = analysis.calibrationMethod === "known_dimension";

  return (
    <div className="relative overflow-hidden rounded-xl border border-rule-strong bg-sand select-none shadow-[var(--shadow-paper)]">
      {/* Subtle top viewport frame strip */}
      {!compact && (
        <div className="flex items-center justify-between border-b border-rule bg-alabaster px-4 py-2 text-xs">
          <div className="flex items-center gap-2 text-stone truncate">
            <ScanLine className="h-3.5 w-3.5 text-moss shrink-0" />
            <span className="text-basalt font-medium truncate">{analysis.title}</span>
          </div>
          <span className="rounded bg-moss-soft text-moss px-2 py-0.5 text-[11px] font-mono shrink-0">
            {(analysis.map50Score * 100).toFixed(0)}% accuracy
          </span>
        </div>
      )}

      {/* Main 16:9 image + SVG mask overlay */}
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-limestone">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={analysis.imageUrl}
          alt={analysis.title}
          className="h-full w-full object-cover"
          draggable={false}
        />

        {/* Animated inference scan beam */}
        <AnimatePresence>
          {scanning && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="pointer-events-none absolute inset-0 z-20"
            >
              <div className="absolute inset-x-0 h-[2px] bg-terracotta shadow-[0_0_24px_4px_rgba(196,74,45,0.45)] animate-scan-beam" />
              <div className="absolute inset-0 bg-paper/10 backdrop-blur-[0.5px]" />
              <div className="absolute top-3 right-3 rounded-md bg-basalt/90 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-alabaster">
                Running YOLO-Seg Inference...
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* SVG polygon mask layer */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full z-10"
        >
          <defs>
            <pattern
              id="unknown-hatch"
              width="2.2"
              height="2.2"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="2.2"
                stroke="#6B655B"
                strokeWidth="0.45"
                strokeOpacity="0.65"
              />
            </pattern>
          </defs>

          {analysis.detections.map((det, idx) => {
            const meta = MATERIAL_CATALOG[det.materialClass];
            const isActive = activeId === det.id;
            const isDimmed = activeId !== null && !isActive;
            const isUnknown = det.materialClass === "unknown";

            return (
              <g
                key={det.id}
                onMouseEnter={() => setHoveredId(det.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => onSelect(selectedId === det.id ? null : det.id)}
                className="cursor-pointer"
              >
                {showMasks && (
                  <motion.polygon
                    points={polygonToPoints(det.polygon)}
                    initial={{ opacity: 0 }}
                    animate={{
                      opacity: isDimmed ? 0.28 : 1,
                      fillOpacity: isActive ? 0.42 : 0.26,
                      strokeWidth: isActive ? 0.72 : 0.42,
                    }}
                    transition={{ duration: 0.35, delay: idx * 0.05 }}
                    fill={isUnknown ? "url(#unknown-hatch)" : meta.color}
                    stroke={isActive ? "#FCFBF8" : meta.color}
                    strokeDasharray={isUnknown ? "1.6 1.1" : undefined}
                    strokeLinejoin="round"
                  />
                )}

                {showBoxes && (
                  <motion.rect
                    x={det.bbox[0]}
                    y={det.bbox[1]}
                    width={det.bbox[2]}
                    height={det.bbox[3]}
                    fill="none"
                    stroke={meta.color}
                    strokeWidth={isActive ? 0.55 : 0.32}
                    strokeDasharray="1.2 0.8"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: isDimmed ? 0.25 : 0.9 }}
                  />
                )}
              </g>
            );
          })}

          {/* Reference Calibration Marker Overlay */}
          {showCalibration && isCheckerboard && (
            <g className="pointer-events-none">
              <motion.polygon
                points="25,83 30,76.5 35,81 30,88"
                fill="rgba(199, 137, 38, 0.22)"
                stroke="#C78926"
                strokeWidth="0.45"
                animate={{ opacity: [0.65, 1, 0.65] }}
                transition={{ duration: 2.2, repeat: Infinity }}
              />
              <circle cx="30" cy="82.2" r="0.85" fill="#C78926" />
            </g>
          )}

          {showCalibration && isRangePole && (
            <g className="pointer-events-none">
              <line
                x1="21.5"
                y1="82.2"
                x2="78.5"
                y2="82.2"
                stroke="#FCFBF8"
                strokeWidth="0.55"
              />
              <line
                x1="21.5"
                y1="82.2"
                x2="78.5"
                y2="82.2"
                stroke="#C44A2D"
                strokeWidth="0.32"
                strokeDasharray="1.4 0.9"
              />
              <line x1="21.5" y1="80" x2="21.5" y2="84.4" stroke="#FCFBF8" strokeWidth="0.5" />
              <line x1="78.5" y1="80" x2="78.5" y2="84.4" stroke="#FCFBF8" strokeWidth="0.5" />
            </g>
          )}
        </svg>

        {/* Crisp HTML labels (keeps typography sharp instead of stretched SVG text) */}
        {showLabels &&
          analysis.detections.map((det) => {
            const meta = MATERIAL_CATALOG[det.materialClass];
            const [cx, cy] = polygonCentroid(det.polygon);
            const isActive = activeId === det.id;
            const isDimmed = activeId !== null && !isActive;
            const isUnknown = det.materialClass === "unknown";

            return (
              <motion.button
                key={`lbl-${det.id}`}
                type="button"
                onMouseEnter={() => setHoveredId(det.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => onSelect(selectedId === det.id ? null : det.id)}
                animate={{
                  opacity: isDimmed ? 0.9 : 1,
                  scale: isActive ? 1.07 : 1,
                }}
                transition={{ duration: 0.2 }}
                style={{ left: `${cx}%`, top: `${cy}%` }}
                className={cn(
                  "absolute z-20 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-md border bg-[#FCFBF8] px-2.5 py-1 shadow-[0_8px_20px_-6px_rgba(30,29,26,0.42)] transition-shadow text-left",
                  isActive
                    ? "border-basalt ring-2 ring-basalt/35"
                    : "border-rule-strong/90"
                )}
              >
                <div className="flex items-center gap-1.5 whitespace-nowrap">
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: meta.color }}
                  />
                  <span className="text-[11px] font-semibold text-basalt leading-none">
                    {meta.shortLabel}
                  </span>
                  <span className="font-mono text-[10px] text-stone leading-none">
                    {Math.round(det.confidence * 100)}%
                  </span>
                  {isUnknown && (
                    <AlertTriangle className="h-3 w-3 text-ochre shrink-0" />
                  )}
                  {det.manuallyCorrected && (
                    <CheckCircle2 className="h-3 w-3 text-moss shrink-0" />
                  )}
                </div>
                {!compact && (
                  <div className="font-mono text-[9.5px] text-mortar mt-0.5 leading-none">
                    {det.estimatedMassTonnes.toFixed(1)} t · {det.estimatedVolumeM3.toFixed(1)} m³
                  </div>
                )}
              </motion.button>
            );
          })}

        {/* Calibration Reference Chip */}
        {showCalibration && (
          <div
            style={{
              left: isCheckerboard ? "30%" : "50%",
              top: isCheckerboard ? "92%" : "89.5%",
            }}
            className="pointer-events-none absolute z-20 -translate-x-1/2 rounded-full border border-ochre/60 bg-alabaster/95 px-2.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#8C5E12] shadow-sm whitespace-nowrap"
          >
            {isCheckerboard
              ? "REF: 60×60 CM MARKER · 14.2 px/cm"
              : "SCALE: 2.00 M RANGE POLE"}
          </div>
        )}
      </div>

      {/* Bottom quick metadata strip */}
      {!compact && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-rule bg-limestone/60 px-3.5 py-2 text-[11px] font-mono text-stone">
          <span className="inline-flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5 text-mortar" />
            {analysis.detections.length} segmented instances
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Eye className="h-3.5 w-3.5 text-mortar" />
            Click any polygon to inspect or reclassify
          </span>
          <span className="text-basalt font-medium">
            Total: {analysis.totalMassTonnes.toFixed(2)} t ({analysis.confidenceLowTonnes}–{analysis.confidenceHighTonnes} t)
          </span>
        </div>
      )}
    </div>
  );
}

/**
 * Class selector dropdown/chip row used for manual override in AI Studio.
 */
export function ClassOverridePicker({
  detection,
  onChange,
}: {
  detection: MaterialDetection;
  onChange: (nextClass: MaterialClass) => void;
}) {
  return (
    <div className="grid grid-cols-3 gap-1.5">
      {PRIMARY_8_CLASSES.map((m) => {
        const active = detection.materialClass === m.id;
        return (
          <button
            key={m.id}
            type="button"
            onClick={() => onChange(m.id)}
            className={cn(
              "flex items-center gap-1.5 rounded-md border px-2 py-1.5 text-[11px] font-medium transition-all cursor-pointer",
              active
                ? "border-basalt bg-basalt text-alabaster"
                : "border-rule bg-alabaster text-mortar hover:bg-limestone"
            )}
          >
            <span
              className="h-2 w-2 rounded-full shrink-0"
              style={{ backgroundColor: active ? "#FCFBF8" : m.color }}
            />
            <span className="truncate">{m.shortLabel}</span>
          </button>
        );
      })}
    </div>
  );
}
