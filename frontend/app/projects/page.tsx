"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Calendar, MapPin } from "lucide-react";
import { useProjects } from "@/hooks/useCircuitApi";
import { Badge, Button, Card, MaterialPill } from "@/components/ui/primitives";
import { Eyebrow } from "@/components/motion/MotionPrimitives";
import { formatDate } from "@/lib/utils";

export default function ProjectsPage() {
  const { data: projects = [] } = useProjects();

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-rule space-y-2">
        <Eyebrow index="07">Project Demand Discovery</Eyebrow>
        <h1 className="font-serif text-3xl sm:text-4xl tracking-[-0.025em] text-basalt">
          Active Material Requirements
        </h1>
        <p className="text-sm text-mortar max-w-2xl">
          Verified construction projects actively procuring recycled aggregate,
          heritage clay brick, reclaimed timber, and secondary sub-base.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {projects.map((proj) => {
          const pct = Math.min(100, Math.round((proj.filledTonnes / proj.neededTonnes) * 100));
          return (
            <Card key={proj.id} className="p-5 sm:p-6 space-y-4 hover:border-rule-strong transition-colors">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      tone={
                        proj.status === "urgent"
                          ? "terracotta"
                          : proj.status === "partially_filled"
                          ? "ochre"
                          : "moss"
                      }
                    >
                      {proj.status.replace("_", " ")}
                    </Badge>
                    <MaterialPill materialClass={proj.materialClass} compact />
                  </div>
                  <h2 className="font-serif text-xl text-basalt pt-1">
                    {proj.name}
                  </h2>
                  <div className="text-xs text-stone">{proj.developer}</div>
                </div>

                <div className="text-right font-mono shrink-0">
                  <div className="text-xl font-semibold text-moss">
                    ${proj.budgetPerTonneUsd}
                  </div>
                  <div className="text-[10px] text-stone">per tonne</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs text-mortar">
                <div className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-terracotta shrink-0" />
                  {proj.distanceKm.toFixed(1)} km · {proj.siteAddress}
                </div>
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-slate shrink-0" />
                  Due {formatDate(proj.deadlineDate)}
                </div>
              </div>

              <div className="rounded-lg bg-paper border border-rule p-3 space-y-2">
                <div className="flex justify-between font-mono text-[11px]">
                  <span className="text-stone">Fulfillment Progress</span>
                  <span className="text-basalt font-semibold">
                    {proj.filledTonnes} / {proj.neededTonnes} t ({pct}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-sand overflow-hidden">
                  <div
                    className="h-full rounded-full bg-moss transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="text-[11px] text-mortar">
                  Required spec: {proj.requiredProcessing} · Min Grade {proj.minQualityGrade}
                </div>
              </div>

              <Link href="/marketplace" className="block">
                <Button variant="outline" size="sm" className="w-full">
                  Run Circular Match Against Lots
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
