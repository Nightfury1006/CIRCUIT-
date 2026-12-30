"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import {
  calculateQuantification,
  CALIBRATION_UNCERTAINTY,
  MATERIAL_CATALOG,
  PRIMARY_8_CLASSES,
  SHAPE_FACTORS,
} from "@/lib/calculations";
import type {
  CalibrationMethod,
  MaterialClass,
  PileGeometryShape,
} from "@/types";
import { cn } from "@/lib/utils";

/**
 * Clean, approachable quantification calculator.
 * Technical formula details stay collapsed unless the user expands them.
 */
export function QuantificationExplorer({ compact = false }: { compact?: boolean }) {
  const [lengthM, setLengthM] = useState(6.4);
  const [widthM, setWidthM] = useState(4.8);
  const [heightM, setHeightM] = useState(1.9);
  const [shape, setShape] = useState<PileGeometryShape>("conical");
  const [material, setMaterial] = useState<MaterialClass>("concrete");
  const [calibration, setCalibration] =
    useState<CalibrationMethod>("reference_marker");
  const [showMath, setShowMath] = useState(false);

  const result = useMemo(
    () =>
      calculateQuantification({
        lengthM,
        widthM,
        heightM,
        shape,
        materialClass: material,
        calibrationMethod: calibration,
      }),
    [lengthM, widthM, heightM, shape, material, calibration]
  );

  const meta = MATERIAL_CATALOG[material];

  return (
    <div className="rounded-2xl border border-rule bg-alabaster p-6 sm:p-8 shadow-[var(--shadow-paper)]">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Simple Controls */}
        <div className="lg:col-span-7 space-y-6">
          {/* Material */}
          <div>
            <div className="text-xs font-medium text-stone mb-2.5">Material</div>
            <div className="flex flex-wrap gap-2">
              {PRIMARY_8_CLASSES.slice(0, compact ? 5 : 8).map((m) => {
                const active = material === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMaterial(m.id)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer",
                      active
                        ? "border-basalt bg-basalt text-alabaster"
                        : "border-rule bg-paper text-mortar hover:border-rule-strong"
                    )}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: active ? "#FCFBF8" : m.color }}
                    />
                    {m.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dimensions */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {[
              { label: "Length", value: lengthM, set: setLengthM, min: 1, max: 18 },
              { label: "Width", value: widthM, set: setWidthM, min: 1, max: 14 },
              { label: "Height", value: heightM, set: setHeightM, min: 0.4, max: 5 },
            ].map((field) => (
              <div key={field.label}>
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="text-stone">{field.label}</span>
                  <span className="font-mono font-medium text-basalt tabular-nums">
                    {field.value.toFixed(1)} m
                  </span>
                </div>
                <input
                  type="range"
                  min={field.min}
                  max={field.max}
                  step={0.1}
                  value={field.value}
                  onChange={(e) => field.set(Number(e.target.value))}
                  className="w-full accent-[#285643] cursor-pointer"
                />
              </div>
            ))}
          </div>

          {/* Optional Shape / Calibration */}
          {!compact && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-rule">
              <div>
                <div className="text-xs font-medium text-stone mb-1.5">Pile shape</div>
                <select
                  value={shape}
                  onChange={(e) => setShape(e.target.value as PileGeometryShape)}
                  className="h-10 w-full rounded-lg border border-rule-strong bg-paper px-3 text-xs text-basalt focus:border-moss focus:outline-none"
                >
                  {(Object.keys(SHAPE_FACTORS) as PileGeometryShape[]).map((key) => (
                    <option key={key} value={key}>
                      {SHAPE_FACTORS[key].label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <div className="text-xs font-medium text-stone mb-1.5">Reference method</div>
                <select
                  value={calibration}
                  onChange={(e) => setCalibration(e.target.value as CalibrationMethod)}
                  className="h-10 w-full rounded-lg border border-rule-strong bg-paper px-3 text-xs text-basalt focus:border-moss focus:outline-none"
                >
                  {(Object.keys(CALIBRATION_UNCERTAINTY) as CalibrationMethod[]).map((key) => (
                    <option key={key} value={key}>
                      {CALIBRATION_UNCERTAINTY[key].shortLabel} ({CALIBRATION_UNCERTAINTY[key].badge})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Calm Output Card */}
        <div className="lg:col-span-5 rounded-xl bg-paper border border-rule p-6 space-y-5">
          <div className="flex items-center justify-center">
            <svg width="210" height="100" viewBox="0 0 240 110" fill="none">
              <polygon
                points="120,100 32,76 120,52 208,76"
                fill="#E6DFD2"
                fillOpacity="0.6"
              />
              <motion.polygon
                animate={{
                  points: `48,78 120,${74 - heightM * 12} 192,78 120,94`,
                }}
                transition={{ type: "spring", stiffness: 200, damping: 22 }}
                fill={meta.color}
                fillOpacity="0.78"
              />
            </svg>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-3 border-t border-rule">
            <div>
              <div className="text-xs text-stone">Est. weight</div>
              <div
                className="font-serif text-3xl sm:text-4xl font-semibold tabular-nums mt-0.5"
                style={{ color: meta.color }}
              >
                {result.massTonnes.toFixed(1)}{" "}
                <span className="text-base font-sans font-normal text-stone">t</span>
              </div>
            </div>
            <div>
              <div className="text-xs text-stone">Est. volume</div>
              <div className="font-serif text-3xl sm:text-4xl font-semibold text-basalt tabular-nums mt-0.5">
                {result.volumeM3.toFixed(1)}{" "}
                <span className="text-base font-sans font-normal text-stone">m³</span>
              </div>
            </div>
          </div>

          <div className="text-xs text-mortar flex items-center justify-between pt-2 border-t border-rule/80">
            <span>Confidence range</span>
            <span className="font-mono text-basalt tabular-nums">
              {result.confidenceLowTonnes} – {result.confidenceHighTonnes} t
            </span>
          </div>

          <div>
            <button
              type="button"
              onClick={() => setShowMath((v) => !v)}
              className="inline-flex items-center gap-1 text-[11px] font-mono text-stone hover:text-basalt cursor-pointer"
            >
              {showMath ? "Hide calculation" : "Show formula"}
              <ChevronDown
                className={cn(
                  "h-3 w-3 transition-transform",
                  showMath && "rotate-180"
                )}
              />
            </button>
            {showMath && (
              <div className="mt-2 rounded-lg bg-limestone/80 px-3 py-2 font-mono text-[10.5px] text-mortar leading-relaxed">
                {result.formulaTrace}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
