"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowRight,
  ArrowUpRight,
  Boxes,
  CheckCircle2,
  Leaf,
  MapPin,
  ScanEye,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { useAuth } from "@/components/layout/Providers";
import {
  useImpactSummary,
  useInventory,
  useListings,
  useMatches,
  useRequests,
} from "@/hooks/useCircuitApi";
import { Badge, Button, Card, MaterialPill } from "@/components/ui/primitives";
import { AnimatedCounter, Eyebrow } from "@/components/motion/MotionPrimitives";
import { RECENT_ACTIVITY } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types";

const ROLE_COPY: Record<
  UserRole,
  { heading: string; sub: string; primaryCta: string; ctaHref: string; tag: string }
> = {
  construction_site: {
    heading: "Site Operations Overview",
    sub: "Track segmented waste piles, active listings, and verified haul-off diversion across your demolition pads.",
    primaryCta: "Analyze New Pile",
    ctaHref: "/analysis",
    tag: "Construction Site",
  },
  recycler: {
    heading: "Intake & Processing Hub",
    sub: "Monitor high-compatibility inbound C&D lots, facility utilization, and nearby transport corridors.",
    primaryCta: "Explore Nearby Lots",
    ctaHref: "/marketplace",
    tag: "Recycler",
  },
  project_owner: {
    heading: "Circular Procurement Console",
    sub: "Source verified secondary aggregate, brick, and timber within your delivery radius and track embodied CO₂e.",
    primaryCta: "Browse Demand Matches",
    ctaHref: "/projects",
    tag: "Project Owner",
  },
  admin: {
    heading: "Network Governance Telemetry",
    sub: "Oversee AI model confidence thresholds, organization verification, PostGIS coverage, and ledger integrity.",
    primaryCta: "Open Admin Console",
    ctaHref: "/admin",
    tag: "Platform Admin",
  },
};

export default function DashboardPage() {
  const { role, user } = useAuth();
  const { data: impact } = useImpactSummary();
  const { data: inventory = [] } = useInventory();
  const { data: listings = [] } = useListings();
  const { data: matches = [] } = useMatches();
  const { data: requests = [] } = useRequests();

  const meta = ROLE_COPY[role];

  const kpis = [
    {
      label: "Waste Processed",
      value: impact?.totalProcessedMassTonnes ?? 128.4,
      decimals: 1,
      suffix: " t",
      delta: "+14.2% MoM",
      tone: "basalt",
      icon: Boxes,
    },
    {
      label: "Recyclable Recovery",
      value: impact?.materialRecoveryRatePct ?? 76.5,
      decimals: 1,
      suffix: "%",
      delta: "R = 98.2 / 128.4 t",
      tone: "moss",
      icon: CheckCircle2,
    },
    {
      label: "Active Listings",
      value: listings.filter((l) => l.available).length,
      decimals: 0,
      suffix: "",
      delta: `${requests.length} open requests`,
      tone: "terracotta",
      icon: TrendingUp,
    },
    {
      label: "Verified CO₂e Offset",
      value: impact?.verifiedCo2eSavingsTonnes ?? 29.4,
      decimals: 1,
      suffix: " t",
      delta: `of ${impact?.estimatedCo2eSavingsTonnes ?? 41.8} t est.`,
      tone: "slate",
      icon: Leaf,
    },
  ];

  const topMatches = matches.filter((m) => m.filters.eligible).slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-rule">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Eyebrow index="01">{meta.tag} Dashboard</Eyebrow>
            <Badge tone="moss">{user.organizationName}</Badge>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl tracking-[-0.025em] text-basalt">
            {meta.heading}
          </h1>
          <p className="text-sm text-mortar max-w-2xl">{meta.sub}</p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link href="/recyclers">
            <Button variant="outline" size="sm">
              <MapPin className="h-3.5 w-3.5" />
              PostGIS Map
            </Button>
          </Link>
          <Link href={meta.ctaHref}>
            <Button variant="primary" size="sm">
              {meta.primaryCta}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          const accentClass =
            kpi.tone === "moss"
              ? "text-moss bg-moss-soft border-moss/20"
              : kpi.tone === "terracotta"
              ? "text-terracotta-deep bg-terracotta-soft border-terracotta/20"
              : kpi.tone === "slate"
              ? "text-slate bg-slate-soft border-slate/20"
              : "text-basalt bg-limestone border-rule";
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05, duration: 0.4 }}
            >
              <Card className="p-5 hover:border-rule-strong transition-colors h-full">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-stone">
                    {kpi.label}
                  </span>
                  <div className={cn("rounded-lg border p-1.5", accentClass)}>
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                </div>
                <div className="font-serif text-3xl sm:text-[2.1rem] font-semibold text-basalt leading-none">
                  <AnimatedCounter
                    value={kpi.value}
                    decimals={kpi.decimals}
                    suffix={kpi.suffix}
                  />
                </div>
                <div className="font-mono text-[11px] text-stone mt-2">
                  {kpi.delta}
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-stone">
                Diversion Progression
              </div>
              <h2 className="font-serif text-xl text-basalt">
                Confirmed vs. Estimated Recovery (Tonnes)
              </h2>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-mono">
              <span className="inline-flex items-center gap-1.5 text-moss">
                <span className="h-2 w-2 rounded-full bg-moss" /> Reused
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate">
                <span className="h-2 w-2 rounded-full bg-slate" /> Recycled
              </span>
              <span className="inline-flex items-center gap-1.5 text-ochre">
                <span className="h-2 w-2 rounded-full bg-ochre" /> Est.
              </span>
            </div>
          </div>

          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={impact?.monthlySeries ?? []}
                margin={{ top: 6, right: 8, left: -16, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="mossGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#285643" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#285643" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="slateGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#355E6B" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#355E6B" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 4" stroke="#E0D9CC" vertical={false} />
                <XAxis
                  dataKey="month"
                  tick={{ fill: "#736D62", fontSize: 11, fontFamily: "var(--font-jetbrains-mono)" }}
                  axisLine={{ stroke: "#D8D1C4" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "#736D62", fontSize: 11, fontFamily: "var(--font-jetbrains-mono)" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FCFBF8",
                    border: "1px solid #C2B8A6",
                    borderRadius: "10px",
                    fontFamily: "var(--font-jetbrains-mono)",
                    fontSize: "11px",
                    color: "#1E1D1A",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="confirmedRecycled"
                  name="Confirmed Recycled (t)"
                  stackId="1"
                  stroke="#355E6B"
                  strokeWidth={2}
                  fill="url(#slateGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="confirmedReused"
                  name="Confirmed Reused (t)"
                  stackId="1"
                  stroke="#285643"
                  strokeWidth={2}
                  fill="url(#mossGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="estimatedPotential"
                  name="Estimated Potential (t)"
                  stackId="1"
                  stroke="#C78926"
                  strokeWidth={1.8}
                  strokeDasharray="4 3"
                  fill="#F8EED8"
                  fillOpacity={0.5}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-5 p-5 sm:p-6">
          <div className="mb-5">
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-stone">
              Material Breakdown
            </div>
            <h2 className="font-serif text-xl text-basalt">
              Recovered Tonnage by Class
            </h2>
          </div>

          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={impact?.byMaterial ?? []}
                layout="vertical"
                margin={{ top: 0, right: 16, left: 10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 4" stroke="#E0D9CC" horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fill: "#736D62", fontSize: 10.5, fontFamily: "var(--font-jetbrains-mono)" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  dataKey="label"
                  type="category"
                  width={70}
                  tick={{ fill: "#4A463F", fontSize: 11, fontFamily: "var(--font-dm-sans)" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: "#EFEAE0" }}
                  contentStyle={{
                    backgroundColor: "#FCFBF8",
                    border: "1px solid #C2B8A6",
                    borderRadius: "10px",
                    fontFamily: "var(--font-jetbrains-mono)",
                    fontSize: "11px",
                  }}
                />
                <Bar dataKey="recoveredTonnes" name="Recovered (t)" radius={[0, 5, 5, 0]} barSize={16}>
                  {(impact?.byMaterial ?? []).map((entry) => (
                    <Cell key={entry.materialClass} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Bottom row: Top Matches + Activity + Quick Inventory */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-5 p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-stone">
                Circular Matching Engine
              </div>
              <h2 className="font-serif text-xl text-basalt">
                Top Eligible Pairings
              </h2>
            </div>
            <Link
              href="/marketplace"
              className="text-xs font-mono text-moss hover:underline inline-flex items-center gap-1"
            >
              All <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="space-y-3">
            {topMatches.map((m) => (
              <div
                key={m.id}
                className="rounded-lg border border-rule bg-paper/70 p-3.5 hover:border-rule-strong transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-basalt truncate">
                      {m.targetName}
                    </div>
                    <div className="text-xs text-stone mt-0.5">
                      {m.sourceTitle} · {m.distanceKm.toFixed(1)} km
                    </div>
                  </div>
                  <span className="font-serif text-2xl font-semibold text-moss tabular-nums shrink-0 leading-none">
                    {m.weightedScore.toFixed(1)}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-rule/80">
                  <MaterialPill materialClass={m.sourceMaterial} compact />
                  <span className="font-mono text-[10.5px] text-mortar">
                    ~{(m.estimatedCo2eSavedKg / 1000).toFixed(2)} t CO₂e
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-4 p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-stone">
                Live Audit Stream
              </div>
              <h2 className="font-serif text-xl text-basalt">Recent Activity</h2>
            </div>
            <ShieldCheck className="h-4 w-4 text-moss" />
          </div>

          <div className="space-y-3.5">
            {RECENT_ACTIVITY.map((item) => {
              const dotColor =
                item.tone === "moss"
                  ? "bg-moss"
                  : item.tone === "terracotta"
                  ? "bg-terracotta"
                  : item.tone === "slate"
                  ? "bg-slate"
                  : "bg-ochre";
              return (
                <div key={item.id} className="flex gap-3">
                  <div className="flex flex-col items-center pt-1.5">
                    <span className={cn("h-2.5 w-2.5 rounded-full shrink-0", dotColor)} />
                    <span className="w-px flex-1 bg-rule mt-1" />
                  </div>
                  <div className="pb-2">
                    <div className="text-[13px] font-medium text-basalt leading-snug">
                      {item.title}
                    </div>
                    <div className="text-xs text-mortar mt-0.5">{item.detail}</div>
                    <div className="font-mono text-[10px] text-pebble mt-1">
                      {item.time}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="lg:col-span-3 p-5 sm:p-6 flex flex-col justify-between bg-limestone/50 bg-draft-grid-fine">
          <div className="space-y-3">
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-stone">
              Quick Field Upload
            </div>
            <h2 className="font-serif text-xl text-basalt leading-tight">
              Run YOLO segmentation on a yard photo.
            </h2>
            <p className="text-xs text-mortar leading-relaxed">
              {inventory.filter((l) => l.status === "pending_review").length} lots
              currently await manual review or weighbridge verification.
            </p>
            <div className="overflow-hidden rounded-lg border border-rule">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/cd-waste-pile.jpg"
                alt="Latest analyzed site pad"
                className="w-full h-28 object-cover"
              />
            </div>
          </div>

          <Link href="/analysis" className="mt-4 block">
            <Button variant="terracotta" className="w-full">
              <ScanEye className="h-4 w-4" />
              Open Analysis Studio
            </Button>
          </Link>
        </Card>
      </div>
    </div>
  );
}
