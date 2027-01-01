"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { MarketingFooter, MarketingNav } from "@/components/layout/MarketingChrome";
import { CircularEcosystem } from "@/components/hero/CircularEcosystem";
import { useLanguage } from "@/components/layout/LanguageProvider";
import { Button } from "@/components/ui/primitives";
import { ARCH_EASE } from "@/components/motion/MotionPrimitives";

export default function LandingPage() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-paper text-basalt flex flex-col">
      <MarketingNav />

      {/* Above-the-fold Hero + Animated Ecosystem */}
      <main id="ecosystem" className="relative flex-1 overflow-hidden">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[440px] opacity-80"
          style={{
            background:
              "radial-gradient(ellipse 68% 45% at 50% 0%, rgba(213,231,220,0.65) 0%, rgba(109,143,232,0.08) 45%, transparent 78%)",
          }}
        />
        <div className="pointer-events-none absolute inset-0 bg-draft-grid opacity-40" />

        <div className="relative z-10 mx-auto max-w-[1280px] px-5 lg:px-8 pt-6 pb-10 lg:pt-8 lg:pb-12 space-y-5">
          {/* Compact, confident Hero Copy so ecosystem sits above the fold */}
          <div className="text-center max-w-3xl mx-auto space-y-2.5">
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: ARCH_EASE }}
              className="inline-flex items-center gap-2 rounded-full border border-moss/25 bg-moss-soft/90 px-3.5 py-1 text-xs font-medium text-moss"
            >
              <Sparkles className="h-3.5 w-3.5 text-terracotta" />
              {t.badge}
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.05, ease: ARCH_EASE }}
              className="font-display text-3xl sm:text-4xl lg:text-[3.1rem] font-extrabold tracking-[-0.03em] leading-[1.06] text-basalt"
            >
              {t.heroTitleTop}{" "}
              <span className="text-moss">{t.heroTitleHighlight}</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1, ease: ARCH_EASE }}
              className="text-base sm:text-lg font-semibold text-terracotta-deep"
            >
              {t.heroSubtitle}
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.14, ease: ARCH_EASE }}
              className="text-xs sm:text-sm text-mortar max-w-xl mx-auto leading-relaxed"
            >
              {t.heroDesc}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.18, ease: ARCH_EASE }}
              className="flex flex-wrap items-center justify-center gap-3 pt-1"
            >
              <Link href="/dashboard">
                <Button variant="moss" size="md" className="rounded-full px-6 shadow-[var(--shadow-glow)]">
                  {t.exploreCta}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="outline" size="md" className="rounded-full px-6">
                  {t.getStartedCta}
                </Button>
              </Link>
            </motion.div>
          </div>

          {/* Immediately Visible Animated C&D Ecosystem */}
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.22, ease: ARCH_EASE }}
            className="space-y-2"
          >
            <CircularEcosystem />
            <p className="text-center text-xs text-stone">{t.ecosystemHint}</p>
          </motion.div>
        </div>
      </main>

      <MarketingFooter />
    </div>
  );
}
