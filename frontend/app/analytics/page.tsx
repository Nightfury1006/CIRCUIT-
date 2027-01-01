"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CheckCircle2, Info, Leaf, Recycle, Repeat2 } from "lucide-react";
import { useImpactSummary } from "@/hooks/useCircuitApi";
import { Badge, Card, MaterialPill } from "@/components/ui/primitives";
import { AnimatedCounter, Eyebrow } from "@/components/motion/MotionPrimitives";
import { MATERIAL_CATALOG } from "@/lib/calculations";

export default function ImpactAnalyticsPage() {
  const { data: impact } = useImpactSummary();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-5 border-b border-rule space-y-2">
        <Eyebrow index="06">Environmental Impact Ledger</Eyebrow>
        <h1 className="font-serif text-3xl sm:text-4xl tracking-[-0.025em] text-basalt">
          Verifiable Diversion &amp; Carbon Accounting
        </h1>
        <p className="text-sm text-mortar max-w-3xl">
          Sustainability reporting explicitly separates estimated potential
          impact from confirmed reused material, confirmed recycled material,
          and actual completed weighbridge transactions.
        </p>
      </div>

      {/* 4-tier credibility cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card className="p-5 border-l-4 border-l-ochre">
          <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-stone mb-1.5">
            Estimated Potential
          </div>
          <div className="font-serif text-3xl font-semibold text-basalt">
            <AnimatedCounter
              value={impact?.estimatedPotentialTonnes ?? 29.5}
              decimals={1}
              suffix=" t"
            />
          </div>
          <div className="text-xs text-mortar mt-2">
            Active listings awaiting weighbridge confirmation
          </div>
        </Card>

        <Card className="p-5 border-l-4 border-l-moss">
          <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-moss mb-1.5 flex items-center gap-1.5">
            <Repeat2 className="h-3.5 w-3.5" />
            Confirmed Reused
          </div>
          <div className="font-serif text-3xl font-semibold text-moss">
            <AnimatedCounter
              value={impact?.verifiedReusedTonnes ?? 34.6}
              decimals={1}
              suffix=" t"
            />
          </div>
          <div className="text-xs text-mortar mt-2">
            Direct project-to-project reuse without remelting
          </div>
        </Card>

        <Card className="p-5 border-l-4 border-l-slate">
          <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate mb-1.5 flex items-center gap-1.5">
            <Recycle className="h-3.5 w-3.5" />
            Confirmed Recycled
          </div>
          <div className="font-serif text-3xl font-semibold text-slate">
            <AnimatedCounter
              value={impact?.verifiedRecycledTonnes ?? 58.1}
              decimals={1}
              suffix=" t"
            />
          </div>
          <div className="text-xs text-mortar mt-2">
            Processed into certified RCA, cullet, or scrap steel
          </div>
        </Card>

        <Card className="p-5 border-l-4 border-l-terracotta">
          <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-terracotta-deep mb-1.5 flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Completed Transactions
          </div>
          <div className="font-serif text-3xl font-semibold text-basalt">
            <AnimatedCounter value={impact?.completedTransactionsCount ?? 38} />
          </div>
          <div className="text-xs text-mortar mt-2">
            Closed-loop exchanges with signed status history
          </div>
        </Card>
      </div>

      {/* Explicit Formula Cards (PDF page 10) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-5 bg-limestone/45 space-y-2">
          <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-stone">
            A. Waste Diversion Rate (D)
          </div>
          <div className="font-serif text-4xl font-semibold text-moss">
            <AnimatedCounter
              value={impact?.wasteDiversionRatePct ?? 64.9}
              decimals={1}
              suffix="%"
            />
          </div>
          <div className="rounded-lg bg-alabaster border border-rule px-3 py-2 font-mono text-[10.5px] text-mortar">
            D = (Verified reused + recycled / Total measured) × 100
          </div>
        </Card>

        <Card className="p-5 bg-limestone/45 space-y-2">
          <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-stone">
            B. Material Recovery Rate (R)
          </div>
          <div className="font-serif text-4xl font-semibold text-slate">
            <AnimatedCounter
              value={impact?.materialRecoveryRatePct ?? 76.5}
              decimals={1}
              suffix="%"
            />
          </div>
          <div className="rounded-lg bg-alabaster border border-rule px-3 py-2 font-mono text-[10.5px] text-mortar">
            R = (Recovered mass / Total processed mass) × 100
          </div>
        </Card>

        <Card className="p-5 bg-limestone/45 space-y-2">
          <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-stone flex items-center gap-1.5">
            <Leaf className="h-3.5 w-3.5 text-terracotta" />
            C. Verified CO₂e Savings
          </div>
          <div className="font-serif text-4xl font-semibold text-terracotta-deep">
            <AnimatedCounter
              value={impact?.verifiedCo2eSavingsTonnes ?? 29.4}
              decimals={1}
              suffix=" t"
            />
          </div>
          <div className="rounded-lg bg-alabaster border border-rule px-3 py-2 font-mono text-[10.5px] text-mortar">
            CO₂e = Σ Mᵢ × EFᵢ, baseline difference
          </div>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7 p-5 sm:p-6">
          <h2 className="font-serif text-xl text-basalt mb-1">
            Monthly Impact Breakdown (Tonnes)
          </h2>
          <p className="text-xs text-stone mb-5">
            Distinguishing potential listings from confirmed reused &amp; recycled tonnage.
          </p>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={impact?.monthlySeries ?? []}
                margin={{ top: 6, right: 8, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 4" stroke="var(--c-rule)" vertical={false} />
                <XAxis
                  dataKey="month"
                  tick={{ fill: "var(--c-stone)", fontSize: 11, fontFamily: "var(--font-jetbrains-mono)" }}
                  axisLine={{ stroke: "var(--c-rule)" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "var(--c-stone)", fontSize: 11, fontFamily: "var(--font-jetbrains-mono)" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--c-alabaster)",
                    border: "1px solid var(--c-rule-strong)",
                    borderRadius: "3px",
                    fontFamily: "var(--font-jetbrains-mono)",
                    fontSize: "11px",
                    color: "var(--c-basalt)",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "11px", fontFamily: "var(--font-jetbrains-mono)" }} />
                <Bar dataKey="confirmedReused" name="Confirmed Reused" stackId="a" fill="#1F4D3A" />
                <Bar dataKey="confirmedRecycled" name="Confirmed Recycled" stackId="a" fill="#335562" />
                <Bar dataKey="estimatedPotential" name="Est. Potential" stackId="a" fill="#A9721D" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-5 p-5 sm:p-6">
          <h2 className="font-serif text-xl text-basalt mb-1">
            CO₂e Offset by Material (Tonnes)
          </h2>
          <p className="text-xs text-stone mb-5">
            Steel and timber drive disproportionate offset per tonne recovered.
          </p>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={impact?.byMaterial ?? []}
                layout="vertical"
                margin={{ top: 0, right: 16, left: 10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 4" stroke="var(--c-rule)" horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fill: "var(--c-stone)", fontSize: 10.5, fontFamily: "var(--font-jetbrains-mono)" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  dataKey="label"
                  type="category"
                  width={70}
                  tick={{ fill: "var(--c-mortar)", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--c-alabaster)",
                    border: "1px solid var(--c-rule-strong)",
                    borderRadius: "3px",
                    fontFamily: "var(--font-jetbrains-mono)",
                    fontSize: "11px",
                    color: "var(--c-basalt)",
                  }}
                />
                <Bar dataKey="co2eSavedTonnes" name="t CO₂e Saved" radius={[0, 2, 2, 0]} barSize={16}>
                  {(impact?.byMaterial ?? []).map((entry) => (
                    <Cell key={entry.materialClass} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Disclosed Emission Factor Methodology Table */}
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 border-b border-rule bg-limestone/50">
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4 text-moss" />
            <h2 className="font-serif text-lg text-basalt">
              Disclosed Emission Factors &amp; Assumptions
            </h2>
          </div>
          <Badge tone="neutral">ICE v3.0 / EPA WARM Adapted</Badge>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-rule bg-paper/70 font-mono text-[10px] uppercase tracking-[0.12em] text-stone">
              <tr>
                <th className="px-4 py-2.5">Material</th>
                <th className="px-4 py-2.5">Recovered (t)</th>
                <th className="px-4 py-2.5">EF Δ (kg CO₂e/t)</th>
                <th className="px-4 py-2.5">Computed Savings</th>
                <th className="px-4 py-2.5">Baseline Difference Basis</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule">
              {(impact?.byMaterial ?? []).map((row) => (
                <tr key={row.materialClass} className="hover:bg-paper/60">
                  <td className="px-4 py-3">
                    <MaterialPill materialClass={row.materialClass} compact />
                  </td>
                  <td className="px-4 py-3 font-mono tabular-nums text-basalt">
                    {row.recoveredTonnes.toFixed(1)} t
                  </td>
                  <td className="px-4 py-3 font-mono tabular-nums font-semibold text-moss">
                    {row.emissionFactor}
                  </td>
                  <td className="px-4 py-3 font-mono tabular-nums font-semibold text-basalt">
                    {row.co2eSavedTonnes.toFixed(2)} t CO₂e
                  </td>
                  <td className="px-4 py-3 text-mortar max-w-md">
                    {MATERIAL_CATALOG[row.materialClass].emissionBasis}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
