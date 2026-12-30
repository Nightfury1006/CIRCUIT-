"use client";

import React, { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { MapPin, Star, Truck } from "lucide-react";
import { useNearbyRecyclers, useProjects } from "@/hooks/useCircuitApi";
import { Badge, Card, MaterialPill } from "@/components/ui/primitives";
import { Eyebrow } from "@/components/motion/MotionPrimitives";
import { PRIMARY_8_CLASSES } from "@/lib/calculations";
import { cn } from "@/lib/utils";
import type { MaterialClass } from "@/types";

const RecyclerMap = dynamic(
  () => import("@/components/maps/RecyclerMap").then((m) => m.RecyclerMap),
  {
    ssr: false,
    loading: () => (
      <div className="h-[460px] lg:h-[540px] rounded-xl border border-rule bg-limestone/60 flex items-center justify-center font-mono text-xs text-stone">
        Loading PostGIS geospatial canvas...
      </div>
    ),
  }
);

export default function RecyclersPage() {
  const [radiusKm, setRadiusKm] = useState(20);
  const [matFilter, setMatFilter] = useState<"all" | MaterialClass>("all");
  const [selectedId, setSelectedId] = useState<string | null>("rec-b");

  const { data: recyclers = [] } = useNearbyRecyclers(radiusKm);
  const { data: projects = [] } = useProjects();

  const filteredRecyclers = useMemo(
    () =>
      recyclers.filter((r) =>
        matFilter === "all" ? true : r.acceptedMaterials.includes(matFilter)
      ),
    [recyclers, matFilter]
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-rule">
        <div className="space-y-2">
          <Eyebrow index="05">Geospatial Intelligence · PostGIS</Eyebrow>
          <h1 className="font-serif text-3xl sm:text-4xl tracking-[-0.025em] text-basalt">
            Nearby Recycler &amp; Project Discovery
          </h1>
          <p className="text-sm text-mortar max-w-2xl">
            Configure your haul radius around Site A to discover certified
            recyclers, active material demand projects, and transport suitability.
          </p>
        </div>

        <div className="rounded-xl border border-rule-strong bg-alabaster px-4 py-3 min-w-[230px]">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-mono uppercase tracking-[0.12em] text-stone">
              Search Radius
            </span>
            <span className="font-mono font-semibold text-moss tabular-nums">
              {radiusKm} km
            </span>
          </div>
          <input
            type="range"
            min={5}
            max={40}
            step={1}
            value={radiusKm}
            onChange={(e) => setRadiusKm(Number(e.target.value))}
            className="w-full accent-[#285643] cursor-pointer"
          />
        </div>
      </div>

      {/* Material pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setMatFilter("all")}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-medium cursor-pointer transition-colors",
              matFilter === "all"
                ? "border-basalt bg-basalt text-alabaster"
                : "border-rule bg-alabaster text-mortar hover:bg-limestone"
            )}
          >
            All Accepted
          </button>
          {PRIMARY_8_CLASSES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMatFilter(m.id)}
              className={cn(
                "rounded-full border px-2.5 py-1 text-xs font-medium cursor-pointer transition-colors",
                matFilter === m.id
                  ? "border-basalt bg-basalt text-alabaster"
                  : "border-rule bg-alabaster text-mortar hover:bg-limestone"
              )}
            >
              {m.shortLabel}
            </button>
          ))}
        </div>

        {/* Legend */}
        <div className="flex items-center gap-3 font-mono text-[10.5px] text-stone">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-terracotta" /> Site A
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded bg-moss" /> Recyclers
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-ochre" /> Demand Projects
          </span>
        </div>
      </div>

      {/* Map + List */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-7">
          <RecyclerMap
            recyclers={filteredRecyclers}
            projects={projects}
            radiusKm={radiusKm}
            selectedId={selectedId}
            onSelectRecycler={setSelectedId}
          />
        </div>

        <div className="xl:col-span-5 space-y-3 max-h-[540px] overflow-y-auto pr-1">
          {filteredRecyclers.map((rec) => {
            const active = selectedId === rec.id;
            return (
              <Card
                key={rec.id}
                onClick={() => setSelectedId(rec.id)}
                className={cn(
                  "p-4 cursor-pointer transition-all",
                  active
                    ? "border-moss bg-moss-soft/35 shadow-[var(--shadow-draft)]"
                    : "hover:border-rule-strong"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-serif text-lg text-basalt leading-tight">
                      {rec.name}
                    </h3>
                    <div className="text-xs text-stone flex items-center gap-1 mt-0.5">
                      <MapPin className="h-3 w-3 text-moss shrink-0" />
                      {rec.distanceKm.toFixed(1)} km · {rec.address}
                    </div>
                  </div>
                  <Badge
                    tone={
                      rec.transportSuitability === "Optimal"
                        ? "moss"
                        : rec.transportSuitability === "Good"
                        ? "ochre"
                        : "neutral"
                    }
                  >
                    <Truck className="h-2.5 w-2.5" />
                    {rec.transportSuitability}
                  </Badge>
                </div>

                <div className="flex flex-wrap gap-1.5 mt-3">
                  {rec.acceptedMaterials.map((m) => (
                    <MaterialPill key={m} materialClass={m} compact />
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-rule font-mono text-[11px]">
                  <div>
                    <span className="text-[9.5px] uppercase text-stone block">
                      Free Cap.
                    </span>
                    <span className="font-semibold text-basalt">
                      {rec.availableCapacityTonnes} t
                    </span>
                  </div>
                  <div>
                    <span className="text-[9.5px] uppercase text-stone block">
                      Gate Fee
                    </span>
                    <span className="font-semibold text-moss">
                      {rec.gateFeePerTonneUsd === 0 ? "Free" : `$${rec.gateFeePerTonneUsd}/t`}
                    </span>
                  </div>
                  <div>
                    <span className="text-[9.5px] uppercase text-stone block">
                      Rating
                    </span>
                    <span className="font-semibold text-basalt inline-flex items-center gap-0.5">
                      <Star className="h-3 w-3 fill-ochre text-ochre" />
                      {rec.rating}
                    </span>
                  </div>
                </div>
              </Card>
            );
          })}

          {filteredRecyclers.length === 0 && (
            <Card className="p-8 text-center text-sm text-stone">
              No recyclers inside {radiusKm} km match this material filter. Try
              widening the search radius slider.
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
