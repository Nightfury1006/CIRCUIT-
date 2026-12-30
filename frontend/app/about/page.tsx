import React from "react";
import Link from "next/link";
import { MarketingFooter, MarketingNav } from "@/components/layout/MarketingChrome";
import { Button, Card } from "@/components/ui/primitives";
import { Eyebrow } from "@/components/motion/MotionPrimitives";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-paper text-basalt">
      <MarketingNav />
      <main className="mx-auto max-w-[960px] px-4 sm:px-6 lg:px-8 py-16 space-y-10">
        <div className="space-y-3">
          <Eyebrow index="ABOUT">Our Principle</Eyebrow>
          <h1 className="font-serif text-4xl sm:text-5xl tracking-[-0.028em]">
            Credible sustainability starts with honest measurement.
          </h1>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Card className="p-6 space-y-2">
            <h2 className="font-serif text-xl">Reference-based quantification</h2>
            <p className="text-sm text-mortar leading-relaxed">
              We never claim exact kilograms from a single uncalibrated photo.
              Every mass estimate stores its reference method, shape factor k,
              bulk density ρ, and explicit uncertainty interval.
            </p>
          </Card>
          <Card className="p-6 space-y-2">
            <h2 className="font-serif text-xl">Auditable carbon math</h2>
            <p className="text-sm text-mortar leading-relaxed">
              CO₂e savings are calculated strictly as baseline-difference
              emission factors multiplied by verified recovered mass—keeping
              estimated potential separate from completed weighbridge tickets.
            </p>
          </Card>
        </div>
        <Link href="/dashboard">
          <Button variant="primary">Explore CIRCUIT Platform</Button>
        </Link>
      </main>
      <MarketingFooter />
    </div>
  );
}
