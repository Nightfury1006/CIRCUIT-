"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileCheck2,
  MapPin,
  ShieldCheck,
  X,
} from "lucide-react";
import type { MaterialPassport } from "@/lib/role-data";
import { MaterialPill } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

/**
 * Interactive Material Passport Drawer/Modal showing chain-of-custody
 * from origin site through AI assessment to direct reuse or recycling.
 */
export function MaterialPassportModal({
  passport,
  onClose,
}: {
  passport: MaterialPassport | null;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {passport && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d0e0c]/60 p-4 backdrop-blur-[2px]"
        >
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[4px] border border-rule-strong bg-alabaster shadow-[var(--shadow-float)]"
          >
            {/* Passport Header Stamp */}
            <div className="flex items-start justify-between gap-4 border-b border-rule bg-limestone/80 px-6 py-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-stone">
                  <FileCheck2 className="h-3.5 w-3.5 text-moss" />
                  <span>Material Passport</span>
                  <span className="text-pebble">·</span>
                  <span className="text-basalt font-semibold">{passport.id}</span>
                </div>
                <h2 className="font-serif text-2xl text-basalt leading-tight">
                  {passport.title}
                </h2>
                <div className="flex items-center gap-1.5 text-xs text-mortar">
                  <MapPin className="h-3.5 w-3.5 text-terracotta shrink-0" />
                  {passport.originLocation}
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-[3px] border border-rule bg-alabaster p-1.5 text-stone hover:text-basalt hover:border-basalt cursor-pointer"
                aria-label="Close passport"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Photo + Key Specs */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
                <div className="sm:col-span-5 overflow-hidden rounded-[3px] border border-rule bg-sand relative min-h-[150px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={passport.imageUrl}
                    alt={passport.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute bottom-2 left-2">
                    <MaterialPill materialClass={passport.materialClass} compact />
                  </div>
                </div>

                <div className="sm:col-span-7 grid grid-cols-2 gap-px bg-rule border border-rule rounded-[3px] overflow-hidden">
                  {[
                    {
                      label: "AI Estimated Mass",
                      val: `${passport.estimatedMassTonnes.toFixed(2)} t`,
                      sub: passport.estimatedRange,
                    },
                    {
                      label: "Weighbridge Actual",
                      val: passport.actualMassTonnes
                        ? `${passport.actualMassTonnes.toFixed(2)} t`
                        : "Pending",
                      sub: passport.actualMassTonnes
                        ? `${(
                            ((passport.actualMassTonnes - passport.estimatedMassTonnes) /
                              passport.estimatedMassTonnes) *
                            100
                          ).toFixed(1)}% variance`
                        : "Awaiting scale",
                    },
                    {
                      label: "Quality & Contam.",
                      val: `Grade ${passport.qualityGrade}`,
                      sub: `${passport.contaminationPct}% contamination`,
                    },
                    {
                      label: "Est. CO₂e Avoided",
                      val: `${passport.co2eOffsetTonnes.toFixed(2)} t`,
                      sub: `${passport.volumeM3.toFixed(2)} m³ · ${passport.confidencePct}% conf`,
                    },
                  ].map((cell) => (
                    <div key={cell.label} className="bg-paper p-3">
                      <div className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-stone">
                        {cell.label}
                      </div>
                      <div className="font-mono text-base font-semibold text-basalt mt-1 tabular-nums">
                        {cell.val}
                      </div>
                      <div className="text-[11px] text-mortar mt-0.5">{cell.sub}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Route Diagram */}
              <div className="border border-rule bg-paper rounded-[3px] px-4 py-3">
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-stone mb-2">
                  Assigned Circular Route
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
                  <span className="border border-rule-strong bg-alabaster px-2.5 py-1 rounded-[2px] text-basalt">
                    Construction Site
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-stone" />
                  <span className="border border-rule-strong bg-alabaster px-2.5 py-1 rounded-[2px] text-basalt">
                    CIRCUIT AI
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-stone" />
                  {passport.routeType === "recycling" ? (
                    <>
                      <span className="border border-terracotta/40 bg-terracotta-soft px-2.5 py-1 rounded-[2px] text-terracotta-deep">
                        Recycler
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-stone" />
                      <span className="border border-moss/40 bg-moss-soft px-2.5 py-1 rounded-[2px] text-moss">
                        Buyer (Recycled Product)
                      </span>
                    </>
                  ) : (
                    <span className="border border-moss/40 bg-moss-soft px-2.5 py-1 rounded-[2px] text-moss">
                      Buyer (Direct Reuse)
                    </span>
                  )}
                </div>
              </div>

              {/* Chain of Custody Steps */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-stone">
                    Chain of Custody Ledger
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] text-moss">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Model {passport.modelVersion}
                  </span>
                </div>

                <div className="border border-rule rounded-[3px] divide-y divide-rule bg-paper/60">
                  {passport.steps.map((step) => (
                    <div key={step.id} className="flex gap-3 p-3.5 text-xs">
                      <div className="pt-0.5 shrink-0">
                        {step.verified ? (
                          <CheckCircle2 className="h-4 w-4 text-moss" />
                        ) : (
                          <Clock className="h-4 w-4 text-ochre" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[10px] uppercase tracking-[0.1em] px-1.5 py-0.5 bg-limestone border border-rule text-basalt rounded-[2px]">
                              {step.stage}
                            </span>
                            <span className="font-medium text-basalt">
                              {step.actor}
                            </span>
                            <span className="text-stone">({step.actorRole})</span>
                          </div>
                          <span className="font-mono text-[10.5px] text-basalt tabular-nums">
                            {step.massTonnes.toFixed(2)} t
                          </span>
                        </div>
                        <p className="text-mortar mt-1 leading-relaxed">{step.note}</p>
                        <div className="font-mono text-[10px] text-pebble mt-1">
                          {step.timestamp}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-rule font-mono text-[10px] text-stone">
                <span>Current holder: {passport.currentHolder}</span>
                <span className={cn("uppercase", passport.actualMassTonnes ? "text-moss" : "text-ochre-text")}>
                  {passport.actualMassTonnes ? "Weighbridge Reconciled" : "Estimate Active"}
                </span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
