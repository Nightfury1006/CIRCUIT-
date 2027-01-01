"use client";

import React, { useState } from "react";
import {
  Bar as ReBar,
  BarChart as ReBarChart,
  CartesianGrid as ReCartesianGrid,
  Legend as ReLegend,
  ResponsiveContainer as ReResponsiveContainer,
  Tooltip as ReTooltip,
  XAxis as ReXAxis,
  YAxis as ReYAxis,
} from "recharts";
import {
  AlertTriangle,
  Building2,
  Check,
  FileCheck2,
  PackageCheck,
  Recycle,
  RotateCcw,
  Scale,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import {
  Badge,
  Button,
  Card,
  Input,
  MaterialPill,
  SectionHeading,
} from "@/components/ui/primitives";
import { useLanguage } from "@/components/layout/LanguageProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { PRIMARY_8_CLASSES } from "@/lib/calculations";
import {
  ESTIMATION_ERROR_LOG,
  INITIAL_ADMIN_APPROVALS,
  INITIAL_DISPUTES,
  INITIAL_FLAGGED_ISSUES,
  INITIAL_PASSPORTS,
  type AdminDispute,
  type AdminFlaggedIssue,
  type AdminUserApproval,
  type MaterialPassport,
} from "@/lib/role-data";
import { useImpactSummary } from "@/hooks/useCircuitApi";
import type { MaterialClass } from "@/types";

export function AdminDashboard({
  onOpenPassport,
}: {
  onOpenPassport: (p: MaterialPassport) => void;
}) {
  const { t } = useLanguage();
  const { toast } = useToast();
  const { data: impact } = useImpactSummary();

  const [approvals, setApprovals] = useState<AdminUserApproval[]>(INITIAL_ADMIN_APPROVALS);
  const [flagged, setFlagged] = useState<AdminFlaggedIssue[]>(INITIAL_FLAGGED_ISSUES);
  const [disputes, setDisputes] = useState<AdminDispute[]>(INITIAL_DISPUTES);

  const [densities, setDensities] = useState<Record<MaterialClass, number>>(() => {
    const map = {} as Record<MaterialClass, number>;
    PRIMARY_8_CLASSES.forEach((m) => (map[m.id] = m.bulkDensityKgM3));
    return map;
  });

  const handleApproval = (a: AdminUserApproval, status: "approved" | "rejected") => {
    setApprovals((prev) => prev.map((x) => (x.id === a.id ? { ...x, status } : x)));
    toast({
      tone: status === "approved" ? "success" : "warning",
      title: status === "approved" ? "Organisation approved" : "Organisation rejected",
      description: `${a.organization} (${a.city})`,
    });
  };

  const resetDensities = () => {
    const map = {} as Record<MaterialClass, number>;
    PRIMARY_8_CLASSES.forEach((m) => (map[m.id] = m.bulkDensityKgM3));
    setDensities(map);
    toast({ tone: "info", title: "Density values reset to defaults" });
  };

  const openFlags = flagged.filter((f) => f.status === "open").length;
  const openDisputes = disputes.filter((d) => d.status === "open").length;

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-rule flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-basalt">{t.admTitle}</h1>
          <p className="text-sm text-mortar max-w-2xl">{t.admSub}</p>
        </div>
        <Badge tone="moss">
          <ShieldCheck className="h-3.5 w-3.5" />
          Authorised Admin Session
        </Badge>
      </div>

      {/* Platform KPI Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: t.admUsers, val: "4", sub: "Sample active accounts", icon: Users, bg: "bg-alabaster" },
          { label: t.admSites, val: "1", sub: "ReNew Construction · Mumbai", icon: Building2, bg: "bg-moss-soft/50" },
          { label: t.admRecyclers, val: "1", sub: "GreenBuild · Pune", icon: Recycle, bg: "bg-slate-soft/55" },
          { label: t.admBuyers, val: "1", sub: "Urban Reuse · Bengaluru", icon: PackageCheck, bg: "bg-terracotta-soft/50" },
        ].map((k) => {
          const Icon = k.icon;
          return (
            <Card key={k.label} className={`p-5 space-y-1.5 ${k.bg}`}>
              <div className="flex items-center justify-between text-xs font-medium text-stone">
                <span>{k.label}</span>
                <Icon className="h-4 w-4 text-moss" />
              </div>
              <div className="text-3xl font-extrabold text-basalt tabular-nums">{k.val}</div>
              <div className="text-xs text-mortar truncate">{k.sub}</div>
            </Card>
          );
        })}
      </div>

      {/* Secondary Recovery Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="text-xs text-stone">{t.admWasteReported}</div>
          <div className="text-2xl font-bold text-basalt mt-1">
            {(impact?.totalMeasuredWasteTonnes ?? 142.8).toFixed(1)} t
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-stone">{t.admWasteRecovered}</div>
          <div className="text-2xl font-bold text-moss mt-1">
            {(impact?.recoveredMaterialMassTonnes ?? 98.2).toFixed(1)} t
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-stone">{t.admActiveRequests}</div>
          <div className="text-2xl font-bold text-terracotta-deep mt-1">
            {openFlags + openDisputes}
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-stone">{t.admCompletedTx}</div>
          <div className="text-2xl font-bold text-slate mt-1">
            {impact?.completedTransactionsCount ?? 38}
          </div>
        </Card>
      </div>

      {/* User Approvals & Disputes */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7 space-y-3">
          <SectionHeading title="Organisation Approvals" />
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-rule bg-limestone text-stone font-semibold">
                  <tr>
                    <th className="px-4 py-3">Organisation</th>
                    <th className="px-4 py-3">Role / City</th>
                    <th className="px-4 py-3">Ref</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rule">
                  {approvals.map((a) => (
                    <tr key={a.id} className="hover:bg-paper/70">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-basalt">{a.organization}</div>
                        <div className="text-[11px] text-stone">{a.contactName} · {a.phone}</div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone="neutral">{a.role}</Badge>
                        <div className="text-[11px] text-stone mt-1">{a.city}</div>
                      </td>
                      <td className="px-4 py-3 text-[11px] text-mortar">{a.documentRef}</td>
                      <td className="px-4 py-3 text-right">
                        {a.status === "pending" ? (
                          <div className="inline-flex gap-1.5">
                            <Button
                              variant="outline"
                              size="sm"
                              aria-label="Reject organisation"
                              onClick={() => handleApproval(a, "rejected")}
                            >
                              <X className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              variant="moss"
                              size="sm"
                              onClick={() => handleApproval(a, "approved")}
                            >
                              <Check className="h-3.5 w-3.5" />
                              {t.admApprove}
                            </Button>
                          </div>
                        ) : (
                          <Badge tone={a.status === "approved" ? "moss" : "terracotta"}>
                            {a.status}
                          </Badge>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        <div className="xl:col-span-5 space-y-3">
          <SectionHeading title={t.admDisputes} />
          <div className="space-y-3">
            {disputes.map((d) => (
              <Card key={d.id} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-basalt">{d.id}</span>
                      <MaterialPill materialClass={d.materialClass} compact />
                    </div>
                    <div className="text-sm font-semibold text-basalt mt-1">{d.parties}</div>
                  </div>
                  <Badge tone={d.status === "open" ? "terracotta" : "moss"}>
                    {d.status === "open" ? `${d.varianceTonnes > 0 ? "+" : ""}${d.varianceTonnes} t` : d.status.replace("_", " ")}
                  </Badge>
                </div>
                <p className="text-xs text-mortar">{d.claimSummary}</p>
                {d.status === "open" && (
                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-rule">
                    {(
                      [
                        ["resolved_site", "Favor Site"],
                        ["resolved_receiver", "Favor Receiver"],
                        ["split", "Split 50/50"],
                      ] as const
                    ).map(([status, label]) => (
                      <Button
                        key={status}
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setDisputes((prev) =>
                            prev.map((x) => (x.id === d.id ? { ...x, status } : x))
                          );
                          toast({ tone: "success", title: "Dispute resolved", description: `${d.id}: ${label}` });
                        }}
                      >
                        {label}
                      </Button>
                    ))}
                  </div>
                )}
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* Flagged Reviews */}
      <div className="space-y-3">
        <SectionHeading title={t.admFlagged} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {flagged.map((f) => (
            <Card key={f.id} className="p-4 flex flex-col sm:flex-row gap-4">
              <div className="sm:w-32 h-28 rounded-xl overflow-hidden bg-sand shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={f.imageUrl} alt={f.lotTitle} className="h-full w-full object-cover" />
              </div>
              <div className="flex-1 flex flex-col justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <MaterialPill materialClass={f.materialClass} compact />
                    <Badge tone={f.status === "open" ? "terracotta" : "moss"}>
                      <AlertTriangle className="h-3 w-3" />
                      {f.status === "open" ? `${f.confidencePct}% conf` : f.status}
                    </Badge>
                  </div>
                  <div className="font-bold text-basalt mt-1.5">{f.lotTitle}</div>
                  <p className="text-xs text-mortar mt-0.5">{f.summary}</p>
                </div>
                <div className="flex flex-wrap gap-2 pt-2 border-t border-rule">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      const p = INITIAL_PASSPORTS[f.passportId];
                      if (p) onOpenPassport(p);
                    }}
                  >
                    <FileCheck2 className="h-3.5 w-3.5" />
                    Passport
                  </Button>
                  {f.status === "open" && (
                    <Button
                      variant="moss"
                      size="sm"
                      onClick={() => {
                        setFlagged((prev) =>
                          prev.map((x) => (x.id === f.id ? { ...x, status: "approved" } : x))
                        );
                        toast({ tone: "success", title: "Listing approved", description: f.lotTitle });
                      }}
                    >
                      Approve
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Density Values & Estimation Error Chart */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <Card className="xl:col-span-6 p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-rule">
            <h2 className="text-lg font-bold text-basalt flex items-center gap-2">
              <Scale className="h-4 w-4 text-moss" />
              {t.admDensities} (kg/m³)
            </h2>
            <Button variant="ghost" size="sm" onClick={resetDensities}>
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {PRIMARY_8_CLASSES.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-rule bg-paper px-3 py-2"
              >
                <span className="text-xs font-medium text-basalt truncate">{m.shortLabel}</span>
                <Input
                  type="number"
                  value={densities[m.id]}
                  onChange={(e) =>
                    setDensities((prev) => ({
                      ...prev,
                      [m.id]: Number(e.target.value) || m.bulkDensityKgM3,
                    }))
                  }
                  className="h-8 w-24 text-right text-xs"
                />
              </div>
            ))}
          </div>
        </Card>

        <Card className="xl:col-span-6 p-5 space-y-3">
          <h2 className="text-lg font-bold text-basalt pb-3 border-b border-rule">
            AI Estimated vs. Actual Weight (tonnes)
          </h2>
          <div className="h-[240px] w-full">
            <ReResponsiveContainer width="100%" height="100%">
              <ReBarChart data={ESTIMATION_ERROR_LOG} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <ReCartesianGrid strokeDasharray="3 4" stroke="var(--c-rule)" vertical={false} />
                <ReXAxis dataKey="lot" tick={{ fill: "var(--c-stone)", fontSize: 10.5 }} axisLine={{ stroke: "var(--c-rule)" }} tickLine={false} />
                <ReYAxis tick={{ fill: "var(--c-stone)", fontSize: 10.5 }} axisLine={false} tickLine={false} />
                <ReTooltip
                  contentStyle={{
                    backgroundColor: "var(--c-alabaster)",
                    border: "1px solid var(--c-rule-strong)",
                    borderRadius: "10px",
                    fontSize: "12px",
                  }}
                />
                <ReLegend wrapperStyle={{ fontSize: "11px" }} />
                <ReBar dataKey="estimated" name="AI Estimate (t)" fill="#E8C95B" radius={[4, 4, 0, 0]} />
                <ReBar dataKey="actual" name="Actual Scale (t)" fill="#183C3A" radius={[4, 4, 0, 0]} />
              </ReBarChart>
            </ReResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}
