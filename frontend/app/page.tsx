"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Camera,
  Leaf,
  MapPin,
  Scale,
  ScanEye,
} from "lucide-react";
import { MarketingFooter, MarketingNav } from "@/components/layout/MarketingChrome";
import {
  ARCH_EASE,
  AnimatedCounter,
  DraftReveal,
} from "@/components/motion/MotionPrimitives";
import { Button, MaterialPill } from "@/components/ui/primitives";
import { SegmentationCanvas } from "@/components/analysis/SegmentationCanvas";
import { QuantificationExplorer } from "@/components/analysis/QuantificationExplorer";
import { MOCK_ANALYSES } from "@/lib/mock-data";

const STEPS = [
  {
    num: "01",
    title: "Snap a yard photo",
    body: "Capture rubble piles beside a simple reference object so scale stays accurate.",
    icon: Camera,
  },
  {
    num: "02",
    title: "Detect & weigh",
    body: "AI outlines concrete, brick, timber, and steel to estimate cubic metres and tonnage.",
    icon: Scale,
  },
  {
    num: "03",
    title: "Match nearby",
    body: "Connect directly with certified recyclers or active sites that need the material.",
    icon: MapPin,
  },
];

export default function LandingPage() {
  const [selectedDet, setSelectedDet] = useState<string | null>(null);
  const [showMasks, setShowMasks] = useState(true);
  const [scanning, setScanning] = useState(false);

  const heroAnalysis = MOCK_ANALYSES[0];

  const triggerRescan = () => {
    setScanning(true);
    setTimeout(() => setScanning(false), 2200);
  };

  return (
    <div className="min-h-screen bg-paper text-basalt">
      <MarketingNav />

      {/* HERO — Calm, uncluttered editorial spread */}
      <section className="mx-auto max-w-[1200px] px-6 lg:px-8 pt-16 pb-20 lg:pt-24 lg:pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 items-center">
          <div className="lg:col-span-6 space-y-6">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: ARCH_EASE }}
              className="text-sm font-medium text-moss"
            >
              Circular construction waste platform
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.06, ease: ARCH_EASE }}
              className="font-serif text-[2.75rem] sm:text-[3.5rem] lg:text-[4.1rem] leading-[1.05] tracking-[-0.03em] text-basalt font-normal"
            >
              Turn demolition rubble into{" "}
              <span className="italic text-terracotta">reusable material.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.14, ease: ARCH_EASE }}
              className="text-base sm:text-lg text-mortar max-w-md leading-relaxed"
            >
              Upload a site photo to estimate what materials you have, how much
              they weigh, and who nearby can reuse or recycle them.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.22, ease: ARCH_EASE }}
              className="flex flex-wrap items-center gap-3 pt-2"
            >
              <Link href="/analysis">
                <Button variant="moss" size="lg">
                  <ScanEye className="h-4 w-4" />
                  Try AI Studio
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button variant="outline" size="lg">
                  View Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </motion.div>
          </div>

          {/* Clean un-cluttered hero photograph */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.12, ease: ARCH_EASE }}
            className="lg:col-span-6"
          >
            <div className="overflow-hidden rounded-2xl border border-rule bg-alabaster shadow-[var(--shadow-paper)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/material-hero.jpg"
                alt="Reclaimed concrete, terracotta brick, steel, oak timber, and aggregate specimens"
                className="w-full aspect-[4/3] object-cover"
              />
            </div>
          </motion.div>
        </div>

        {/* Quiet 3-stat strip */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.35 }}
          className="grid grid-cols-3 gap-6 max-w-2xl mt-16 pt-8 border-t border-rule"
        >
          <div>
            <div className="font-serif text-3xl text-basalt">
              <AnimatedCounter value={64.9} decimals={1} suffix="%" />
            </div>
            <div className="text-xs text-stone mt-1">Waste diverted</div>
          </div>
          <div>
            <div className="font-serif text-3xl text-moss">
              <AnimatedCounter value={91.4} decimals={1} suffix="%" />
            </div>
            <div className="text-xs text-stone mt-1">Detection accuracy</div>
          </div>
          <div>
            <div className="font-serif text-3xl text-terracotta">
              <AnimatedCounter value={29.4} decimals={1} suffix=" t" />
            </div>
            <div className="text-xs text-stone mt-1">Verified CO₂e saved</div>
          </div>
        </motion.div>
      </section>

      {/* HOW IT WORKS — 3 spacious steps */}
      <section
        id="how-it-works"
        className="border-y border-rule bg-limestone/45 py-20 lg:py-24"
      >
        <div className="mx-auto max-w-[1200px] px-6 lg:px-8">
          <DraftReveal className="max-w-lg mb-12">
            <h2 className="font-serif text-3xl sm:text-4xl tracking-[-0.025em] text-basalt">
              Three simple steps.
            </h2>
            <p className="text-mortar mt-2">
              From a phone photograph to a verified material transfer.
            </p>
          </DraftReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {STEPS.map((step, i) => {
              const Icon = step.icon;
              return (
                <DraftReveal key={step.num} delay={i * 0.08}>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-rule-strong bg-alabaster text-moss">
                        <Icon className="h-4 w-4" />
                      </div>
                      <span className="font-mono text-xs text-pebble">
                        {step.num}
                      </span>
                    </div>
                    <h3 className="font-serif text-xl text-basalt">
                      {step.title}
                    </h3>
                    <p className="text-sm text-mortar leading-relaxed max-w-xs">
                      {step.body}
                    </p>
                  </div>
                </DraftReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* INTERACTIVE AI DEMO — Focused & calm */}
      <section
        id="demo"
        className="mx-auto max-w-[1200px] px-6 lg:px-8 py-20 lg:py-24"
      >
        <DraftReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-8">
          <div className="max-w-xl space-y-2">
            <h2 className="font-serif text-3xl sm:text-4xl tracking-[-0.025em] text-basalt">
              See what AI detects.
            </h2>
            <p className="text-sm sm:text-base text-mortar">
              Click any pile to inspect its material class and estimated weight.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant={showMasks ? "primary" : "outline"}
              size="sm"
              onClick={() => setShowMasks((v) => !v)}
            >
              {showMasks ? "Hide masks" : "Show masks"}
            </Button>
            <Button variant="outline" size="sm" onClick={triggerRescan}>
              Replay scan
            </Button>
          </div>
        </DraftReveal>

        <DraftReveal delay={0.08}>
          <SegmentationCanvas
            analysis={heroAnalysis}
            selectedId={selectedDet}
            onSelect={setSelectedDet}
            showMasks={showMasks}
            showBoxes={false}
            showLabels
            showCalibration
            scanning={scanning}
            compact
          />
        </DraftReveal>

        <div className="mt-6 flex justify-end">
          <Link href="/analysis">
            <Button variant="ghost" size="sm" className="text-moss">
              Open full Analysis Studio
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* SIMPLE WEIGHT CALCULATOR */}
      <section className="border-y border-rule bg-limestone/40 py-20 lg:py-24">
        <div className="mx-auto max-w-[1200px] px-6 lg:px-8">
          <DraftReveal className="max-w-xl space-y-2 mb-8">
            <h2 className="font-serif text-3xl sm:text-4xl tracking-[-0.025em] text-basalt">
              Estimate pile weight.
            </h2>
            <p className="text-sm sm:text-base text-mortar">
              Adjust the pile size and material below for an instant volume and tonnage range.
            </p>
          </DraftReveal>

          <DraftReveal delay={0.08}>
            <QuantificationExplorer compact />
          </DraftReveal>
        </div>
      </section>

      {/* SIMPLE MATCHING EXAMPLE */}
      <section className="mx-auto max-w-[1200px] px-6 lg:px-8 py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <DraftReveal className="lg:col-span-5 space-y-4">
            <h2 className="font-serif text-3xl sm:text-4xl tracking-[-0.025em] text-basalt">
              Find the best match nearby.
            </h2>
            <p className="text-sm sm:text-base text-mortar leading-relaxed">
              Once a lot is measured, CIRCUIT ranks nearby recyclers and building
              projects by material fit, quantity, distance, and quality.
            </p>
            <div className="pt-2">
              <Link href="/marketplace">
                <Button variant="primary">
                  Explore Marketplace
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </DraftReveal>

          <DraftReveal delay={0.1} className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-moss/35 bg-moss-soft/45 p-6 space-y-4">
              <div className="flex items-start justify-between">
                <MaterialPill materialClass="concrete" compact />
                <span className="font-serif text-3xl font-semibold text-moss tabular-nums">
                  96
                </span>
              </div>
              <div>
                <div className="font-medium text-basalt">GreenLoop Aggregates</div>
                <div className="text-xs text-mortar mt-1">
                  Recycler · 5.0 km away
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-moss pt-3 border-t border-moss/20">
                <Leaf className="h-3.5 w-3.5" />
                Best overall match
              </div>
            </div>

            <div className="rounded-2xl border border-rule bg-alabaster p-6 space-y-4">
              <div className="flex items-start justify-between">
                <MaterialPill materialClass="concrete" compact />
                <span className="font-serif text-3xl font-semibold text-basalt tabular-nums">
                  85
                </span>
              </div>
              <div>
                <div className="font-medium text-basalt">Northgate Transit Plaza</div>
                <div className="text-xs text-mortar mt-1">
                  Direct reuse · 12.0 km away
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-stone pt-3 border-t border-rule">
                <MapPin className="h-3.5 w-3.5" />
                Needs 8 t recycled aggregate
              </div>
            </div>
          </DraftReveal>
        </div>
      </section>

      {/* SIMPLE CLOSING CTA */}
      <section className="mx-auto max-w-[1200px] px-6 lg:px-8 pb-24">
        <DraftReveal>
          <div className="rounded-2xl bg-moss px-8 py-14 sm:px-14 text-alabaster flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-lg">
              <h2 className="font-serif text-3xl sm:text-4xl leading-tight">
                Ready to explore the workspace?
              </h2>
              <p className="text-sm text-alabaster/80">
                Switch between Site, Recycler, Project, and Admin views anytime.
              </p>
            </div>
            <Link href="/dashboard" className="shrink-0">
              <Button
                size="lg"
                className="bg-alabaster text-basalt hover:bg-limestone shadow-none"
              >
                Open Dashboard
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </DraftReveal>
      </section>

      <MarketingFooter />
    </div>
  );
}
