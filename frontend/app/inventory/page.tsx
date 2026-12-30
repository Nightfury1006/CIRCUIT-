"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  FileSearch,
  ScanEye,
  Search,
  ShieldAlert,
} from "lucide-react";
import { useInventory } from "@/hooks/useCircuitApi";
import {
  Badge,
  Button,
  Card,
  Input,
  MaterialPill,
} from "@/components/ui/primitives";
import { Eyebrow } from "@/components/motion/MotionPrimitives";
import { CALIBRATION_UNCERTAINTY } from "@/lib/calculations";
import { formatDate } from "@/lib/utils";
import type { VerificationStatus } from "@/types";

export default function InventoryPage() {
  const { data: lots = [] } = useInventory();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | VerificationStatus>("all");

  const filtered = useMemo(() => {
    return lots.filter((l) => {
      const matchText =
        l.title.toLowerCase().includes(query.toLowerCase()) ||
        l.siteName.toLowerCase().includes(query.toLowerCase()) ||
        l.materialClass.toLowerCase().includes(query.toLowerCase());
      const matchStatus = statusFilter === "all" || l.status === statusFilter;
      return matchText && matchStatus;
    });
  }, [lots, query, statusFilter]);

  const totalEst = lots.reduce((s, l) => s + l.estimatedMassTonnes, 0);
  const totalVer = lots.reduce((s, l) => s + (l.verifiedMassTonnes ?? 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-rule">
        <div className="space-y-2">
          <Eyebrow index="03">Waste Inventory &amp; Provenance</Eyebrow>
          <h1 className="font-serif text-3xl sm:text-4xl tracking-[-0.025em] text-basalt">
            Estimated vs. Verified Lot Ledger
          </h1>
          <p className="text-sm text-mortar max-w-2xl">
            Every lot stores AI-estimated quantities separately from weighbridge-verified
            mass, recording the exact model version, calibration method, and timestamp.
          </p>
        </div>

        <Link href="/analysis">
          <Button variant="moss" size="sm">
            <ScanEye className="h-3.5 w-3.5" />
            New Scan Upload
          </Button>
        </Link>
      </div>

      {/* Summary strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4 flex items-center justify-between">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-stone">
              Total AI Estimated
            </div>
            <div className="font-serif text-2xl font-semibold text-basalt mt-1 tabular-nums">
              {totalEst.toFixed(2)} t
            </div>
          </div>
          <Clock className="h-5 w-5 text-ochre" />
        </Card>
        <Card className="p-4 flex items-center justify-between">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-stone">
              Weighbridge Verified
            </div>
            <div className="font-serif text-2xl font-semibold text-moss mt-1 tabular-nums">
              {totalVer.toFixed(2)} t
            </div>
          </div>
          <CheckCircle2 className="h-5 w-5 text-moss" />
        </Card>
        <Card className="p-4 flex items-center justify-between">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-stone">
              Pending Manual Review
            </div>
            <div className="font-serif text-2xl font-semibold text-terracotta mt-1 tabular-nums">
              {lots.filter((l) => l.status === "pending_review").length} lots
            </div>
          </div>
          <ShieldAlert className="h-5 w-5 text-terracotta" />
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative max-w-sm w-full">
          <Search className="h-4 w-4 text-pebble absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            placeholder="Search lot, site, or material..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(["all", "verified", "estimated", "pending_review"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-mono uppercase tracking-[0.08em] cursor-pointer transition-colors ${
                statusFilter === s
                  ? "border-basalt bg-basalt text-alabaster"
                  : "border-rule bg-alabaster text-mortar hover:bg-limestone"
              }`}
            >
              {s.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-rule bg-limestone/60 font-mono text-[10px] uppercase tracking-[0.12em] text-stone">
              <tr>
                <th className="px-4 py-3">Lot &amp; Site</th>
                <th className="px-4 py-3">Material</th>
                <th className="px-4 py-3">Estimated</th>
                <th className="px-4 py-3">Verified</th>
                <th className="px-4 py-3">Calibration / Model</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Analyzed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule">
              {filtered.map((lot) => (
                <tr key={lot.id} className="hover:bg-paper/80 transition-colors">
                  <td className="px-4 py-3.5 max-w-[260px]">
                    <div className="font-semibold text-basalt text-[13px]">
                      {lot.title}
                    </div>
                    <div className="text-[11px] text-stone mt-0.5">{lot.siteName}</div>
                    <div className="font-mono text-[10px] text-pebble mt-1">
                      {lot.provenanceNote}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <MaterialPill materialClass={lot.materialClass} compact />
                    <div className="font-mono text-[10px] text-stone mt-1">
                      Grade {lot.qualityGrade} · {lot.contaminationPct}% contam
                    </div>
                  </td>
                  <td className="px-4 py-3.5 font-mono tabular-nums">
                    <div className="font-semibold text-basalt">
                      {lot.estimatedMassTonnes.toFixed(2)} t
                    </div>
                    <div className="text-[10px] text-stone">
                      {lot.volumeM3.toFixed(1)} m³ · {lot.confidencePct}%
                    </div>
                  </td>
                  <td className="px-4 py-3.5 font-mono tabular-nums">
                    {lot.verifiedMassTonnes !== null ? (
                      <span className="font-semibold text-moss">
                        {lot.verifiedMassTonnes.toFixed(2)} t
                      </span>
                    ) : (
                      <span className="text-pebble">Pending</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[10.5px] text-mortar">
                    <div>{CALIBRATION_UNCERTAINTY[lot.calibrationMethod].label}</div>
                    <div className="text-pebble">{lot.modelVersion}</div>
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge
                      tone={
                        lot.status === "verified"
                          ? "moss"
                          : lot.status === "pending_review"
                          ? "terracotta"
                          : "ochre"
                      }
                    >
                      {lot.status.replace("_", " ")}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[11px] text-stone whitespace-nowrap">
                    {formatDate(lot.analyzedAt)}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-stone">
                    <FileSearch className="h-6 w-6 mx-auto mb-2 text-pebble" />
                    No waste lots match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
