import React from "react";
import Link from "next/link";
import { ArrowRight, Database, Layers, Server, Sparkles } from "lucide-react";
import { MarketingFooter, MarketingNav } from "@/components/layout/MarketingChrome";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { Eyebrow } from "@/components/motion/MotionPrimitives";

const ENDPOINTS = [
  ["POST", "/api/v1/auth/register", "Registration"],
  ["POST", "/api/v1/auth/login", "Login (JWT access + refresh)"],
  ["POST", "/api/v1/waste/upload", "Upload image to object storage"],
  ["POST", "/api/v1/analysis/{id}/run", "Run YOLO segmentation inference"],
  ["GET", "/api/v1/analysis/{id}", "Retrieve segmentation masks & metadata"],
  ["POST", "/api/v1/quantification/estimate", "Calculate volume, mass & confidence"],
  ["GET", "/api/v1/waste/inventory", "View quantified waste inventory"],
  ["POST", "/api/v1/listings", "Publish reusable material listing"],
  ["GET", "/api/v1/matches", "Rank eligible circular matches"],
  ["GET", "/api/v1/recyclers/nearby", "PostGIS nearby recycler search"],
  ["POST", "/api/v1/requests", "Submit material request"],
  ["PATCH", "/api/v1/requests/{id}", "Advance transaction status history"],
  ["GET", "/api/v1/analytics/impact", "Diversion, recovery & CO₂e ledger"],
];

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-paper text-basalt">
      <MarketingNav />
      <main className="mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-8 py-16 space-y-14">
        <div className="max-w-2xl space-y-3">
          <Eyebrow index="ARCH">System Architecture</Eyebrow>
          <h1 className="font-serif text-4xl sm:text-5xl tracking-[-0.028em]">
            Clean separation from pixels to PostGIS.
          </h1>
          <p className="text-mortar leading-relaxed">
            The frontend never directly accesses the AI model or PostgreSQL
            database. Every operation passes cleanly through the FastAPI REST
            application layer.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { title: "Next.js 16 Frontend", desc: "React 19, TypeScript, Tailwind, Framer Motion, Recharts, Leaflet, TanStack Query, RHF + Zod", icon: Layers },
            { title: "FastAPI Gateway", desc: "REST API, Pydantic validation, SQLAlchemy 2.0, Alembic, JWT auth, Celery workers", icon: Server },
            { title: "YOLO-Seg AI Engine", desc: "Ultralytics instance segmentation, OpenCV geometry, NumPy, Pandas, scikit-learn", icon: Sparkles },
            { title: "PostgreSQL + PostGIS", desc: "UUID PKs, spatial geography points, Supabase Storage/Cloudinary, Redis cache", icon: Database },
          ].map((b) => {
            const Icon = b.icon;
            return (
              <Card key={b.title} className="p-5 space-y-2.5">
                <Icon className="h-5 w-5 text-moss" />
                <h2 className="font-serif text-lg text-basalt">{b.title}</h2>
                <p className="text-xs text-mortar leading-relaxed">{b.desc}</p>
              </Card>
            );
          })}
        </div>

        <Card className="overflow-hidden">
          <div className="px-6 py-4 border-b border-rule bg-limestone/60 flex items-center justify-between">
            <h2 className="font-serif text-xl text-basalt">REST API Contract</h2>
            <Badge tone="moss">13 Domain Endpoints</Badge>
          </div>
          <div className="divide-y divide-rule">
            {ENDPOINTS.map(([method, path, purpose]) => (
              <div key={path + method} className="flex flex-wrap items-center gap-3 px-6 py-3 text-xs">
                <span className="font-mono font-semibold w-14 text-moss">{method}</span>
                <span className="font-mono text-basalt flex-1 min-w-[220px]">{path}</span>
                <span className="text-mortar">{purpose}</span>
              </div>
            ))}
          </div>
        </Card>

        <div className="flex gap-3">
          <Link href="/analysis">
            <Button variant="moss">
              Try Analysis Studio <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/dashboard">
            <Button variant="outline">Open Dashboard</Button>
          </Link>
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}
