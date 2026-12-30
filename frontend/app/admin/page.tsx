"use client";

import React, { useState } from "react";
import { Cpu, Database, Server, ShieldCheck } from "lucide-react";
import { Badge, Card } from "@/components/ui/primitives";
import { Eyebrow } from "@/components/motion/MotionPrimitives";

const DB_TABLES = [
  "users", "organizations", "sites", "waste_uploads", "ai_analyses",
  "material_detections", "waste_lots", "material_estimates", "recycler_profiles",
  "project_requirements", "listings", "matches", "material_requests",
  "transactions", "impact_records",
];

export default function AdminPage() {
  const [threshold, setThreshold] = useState(0.55);

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-rule space-y-2">
        <Eyebrow index="09">Admin &amp; Model Governance</Eyebrow>
        <h1 className="font-serif text-3xl sm:text-4xl tracking-[-0.025em] text-basalt">
          Platform Health &amp; Schema Registry
        </h1>
        <p className="text-sm text-mortar max-w-2xl">
          Monitor Ultralytics YOLO segmentation confidence thresholds, PostGIS
          tables, and API gateway status.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Vision Model", value: "v2.1", sub: "yolov8l-seg-circuit", icon: Cpu },
          { label: "Seg mAP50", value: "91.4%", sub: "8 classes + unknown", icon: ShieldCheck },
          { label: "API Gateway", value: "13 Routes", sub: "FastAPI /api/v1/*", icon: Server },
          { label: "Schema Tables", value: "15 Tables", sub: "PostgreSQL + PostGIS", icon: Database },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label} className="p-5 space-y-2">
              <div className="flex items-center justify-between text-stone font-mono text-[10px] uppercase tracking-[0.14em]">
                {item.label}
                <Icon className="h-4 w-4 text-moss" />
              </div>
              <div className="font-serif text-3xl font-semibold text-basalt">{item.value}</div>
              <div className="font-mono text-[11px] text-mortar">{item.sub}</div>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-5 p-6 space-y-4">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-stone">
              Safety Policy
            </div>
            <h2 className="font-serif text-xl text-basalt mt-0.5">
              Low-Confidence Fallback Threshold
            </h2>
          </div>
          <p className="text-xs text-mortar leading-relaxed">
            Detections scoring below this threshold are routed to{" "}
            <span className="font-mono text-basalt">unknown</span> rather than
            forcing an incorrect material classification.
          </p>
          <div className="rounded-lg bg-paper border border-rule p-4">
            <div className="flex justify-between font-mono text-xs mb-2">
              <span className="text-stone">Cutoff</span>
              <span className="text-terracotta-deep font-semibold">{threshold.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.3}
              max={0.85}
              step={0.05}
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              className="w-full accent-[#C44A2D] cursor-pointer"
            />
          </div>
        </Card>

        <Card className="lg:col-span-7 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-stone">
                PostgreSQL + PostGIS (UUID PKs)
              </div>
              <h2 className="font-serif text-xl text-basalt mt-0.5">
                Core Relational Tables
              </h2>
            </div>
            <Badge tone="moss">Schema Ready</Badge>
          </div>
          <div className="flex flex-wrap gap-2">
            {DB_TABLES.map((t) => (
              <span
                key={t}
                className="rounded-lg border border-rule bg-paper px-3 py-1.5 font-mono text-xs text-basalt"
              >
                {t}
              </span>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
