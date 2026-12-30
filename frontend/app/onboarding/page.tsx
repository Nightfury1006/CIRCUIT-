import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Ruler, MapPin, ShieldCheck } from "lucide-react";
import { CircuitLogo } from "@/components/motion/CircuitBrand";
import { Button, Card } from "@/components/ui/primitives";
import { Eyebrow } from "@/components/motion/MotionPrimitives";

export default function OnboardingPage() {
  const steps = [
    { icon: MapPin, title: "Register Site Coordinates", desc: "Add PostGIS geography points for each construction yard or recycling plant." },
    { icon: Ruler, title: "Print Reference Marker", desc: "Place a 60 × 60 cm checkerboard or 2.0 m rod beside each waste pile before capturing photos." },
    { icon: ShieldCheck, title: "Verify Organization", desc: "Upload ISO/environmental certification to unlock priority matching scores." },
  ];

  return (
    <div className="min-h-screen bg-paper bg-draft-grid flex items-center justify-center p-4">
      <Card className="max-w-2xl w-full p-8 space-y-6 shadow-[var(--shadow-float)]">
        <CircuitLogo subtitle />
        <div className="space-y-2">
          <Eyebrow index="SETUP">Organization Onboarding</Eyebrow>
          <h1 className="font-serif text-3xl text-basalt">
            Three quick checks before your first pile scan.
          </h1>
        </div>
        <div className="space-y-3">
          {steps.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.title} className="flex gap-3.5 rounded-xl border border-rule bg-paper p-4">
                <Icon className="h-5 w-5 text-moss shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-semibold text-basalt flex items-center gap-1.5">
                    {s.title}
                    <CheckCircle2 className="h-3.5 w-3.5 text-moss/60" />
                  </div>
                  <div className="text-xs text-mortar mt-0.5">{s.desc}</div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex gap-3 pt-2">
          <Link href="/analysis">
            <Button variant="moss">
              Launch AI Analysis Studio <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/dashboard">
            <Button variant="outline">Skip to Dashboard</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
