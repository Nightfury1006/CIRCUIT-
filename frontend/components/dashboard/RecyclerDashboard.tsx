"use client";

import React, { useState } from "react";
import {
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  FileCheck2,
  MapPin,
  PackagePlus,
  Phone,
  Scale,
  Truck,
  X,
} from "lucide-react";
import {
  Badge,
  Button,
  Card,
  Input,
  Label,
  MaterialPill,
  SectionHeading,
} from "@/components/ui/primitives";
import { useLanguage } from "@/components/layout/LanguageProvider";
import { useToast } from "@/components/ui/ToastProvider";
import {
  INITIAL_PASSPORTS,
  INITIAL_RECYCLER_JOBS,
  type CollectionStage,
  type MaterialPassport,
  type RecyclerCollectionJob,
} from "@/lib/role-data";
import { cn, formatINR } from "@/lib/utils";

const STAGE_ORDER: CollectionStage[] = [
  "new_request",
  "accepted",
  "on_the_way",
  "collected",
  "completed",
];

/**
 * Designed for small recycling facility owners and workers:
 * Large touch-friendly buttons, plain language, clear progress steps,
 * and optional Advanced Details tucked behind a toggle.
 */
export function RecyclerDashboard({
  onOpenPassport,
}: {
  onOpenPassport: (p: MaterialPassport) => void;
}) {
  const { t } = useLanguage();
  const { toast, confirm } = useToast();

  const [jobs, setJobs] = useState<RecyclerCollectionJob[]>(INITIAL_RECYCLER_JOBS);
  const [weightInputs, setWeightInputs] = useState<Record<string, string>>({});
  const [productForms, setProductForms] = useState<
    Record<string, { name: string; tonnes: string; price: string }>
  >({});
  const [showAdvanced, setShowAdvanced] = useState(false);

  const stageLabel = (s: CollectionStage) => {
    switch (s) {
      case "new_request":
        return t.recStageNew;
      case "accepted":
        return t.recStageAccepted;
      case "on_the_way":
        return t.recStageWay;
      case "collected":
        return t.recStageCollected;
      case "completed":
        return t.recStageDone;
    }
  };

  const handleAccept = async (job: RecyclerCollectionJob) => {
    const ok = await confirm({
      title: "Accept this pickup?",
      description: `Pick up ${job.estimatedMassTonnes} tonnes of ${job.title} from ${job.locationLabel} on ${job.collectionDate}.`,
      confirmLabel: t.recAcceptJob,
      cancelLabel: t.cancel,
    });
    if (!ok) return;

    setJobs((prev) =>
      prev.map((j) => (j.id === job.id ? { ...j, stage: "accepted" } : j))
    );
    toast({
      tone: "success",
      title: "Collection accepted",
      description: `${job.siteName} has been notified.`,
    });
  };

  const handleReject = async (job: RecyclerCollectionJob) => {
    const ok = await confirm({
      title: "Reject this request?",
      description: `Decline pickup request ${job.id} from ${job.siteName}.`,
      confirmLabel: t.recRejectJob,
      cancelLabel: t.cancel,
      tone: "danger",
    });
    if (!ok) return;

    setJobs((prev) =>
      prev.map((j) => (j.id === job.id ? { ...j, stage: "rejected" } : j))
    );
    toast({
      tone: "warning",
      title: "Request rejected",
      description: `${job.id} removed from active pickups.`,
    });
  };

  const handleAdvanceStage = (job: RecyclerCollectionJob) => {
    if (job.stage === "rejected" || job.stage === "completed") return;
    const idx = STAGE_ORDER.indexOf(job.stage);
    const next = STAGE_ORDER[Math.min(STAGE_ORDER.length - 1, idx + 1)];
    setJobs((prev) =>
      prev.map((j) => (j.id === job.id ? { ...j, stage: next } : j))
    );
    toast({
      tone: "success",
      title: "Status updated",
      description: `${job.title} is now "${stageLabel(next)}".`,
    });
  };

  const handleSaveWeight = (job: RecyclerCollectionJob) => {
    const val = parseFloat(weightInputs[job.id] ?? "");
    if (!Number.isFinite(val) || val <= 0) {
      toast({
        tone: "error",
        title: "Enter a valid weight",
        description: "Please enter actual weight received in tonnes.",
      });
      return;
    }
    setJobs((prev) =>
      prev.map((j) =>
        j.id === job.id ? { ...j, actualWeightReceivedTonnes: val } : j
      )
    );
    toast({
      tone: "success",
      title: "Weight saved",
      description: `Recorded ${val.toFixed(1)} tonnes for ${job.title}.`,
    });
  };

  const handleAddProduct = (job: RecyclerCollectionJob) => {
    const form = productForms[job.id];
    const qty = parseFloat(form?.tonnes ?? "");
    const price = parseFloat(form?.price ?? "800");
    const name = form?.name?.trim() || "Recycled Aggregate 20 mm";

    if (!Number.isFinite(qty) || qty <= 0) {
      toast({
        tone: "error",
        title: "Enter output quantity",
        description: "Please enter how many tonnes of recycled product are ready.",
      });
      return;
    }

    setJobs((prev) =>
      prev.map((j) =>
        j.id === job.id
          ? {
              ...j,
              processedOutputTonnes: qty,
              processedProductName: name,
              processedPriceInr: price,
              listedForBuyers: true,
              stage: "completed",
            }
          : j
      )
    );
    toast({
      tone: "success",
      title: "Product listed successfully",
      description: `${qty} tonnes of ${name} at ${formatINR(price)}/tonne is now live for buyers.`,
    });
  };

  const newCount = jobs.filter((j) => j.stage === "new_request").length;
  const acceptedCount = jobs.filter((j) => j.stage === "accepted").length;
  const progressCount = jobs.filter(
    (j) => j.stage === "on_the_way" || j.stage === "collected"
  ).length;
  const completedCount = jobs.filter((j) => j.stage === "completed").length;

  return (
    <div className="space-y-6">
      {/* Simple Friendly Header */}
      <div className="pb-5 border-b border-rule space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold text-basalt">
          {t.recTitle}
        </h1>
        <p className="text-sm text-mortar max-w-2xl">{t.recSub}</p>
      </div>

      {/* 4 Big Visual Counters */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: t.recNewKpi, val: newCount, tint: "bg-terracotta-soft/60", text: "text-terracotta-deep" },
          { label: t.recAcceptedKpi, val: acceptedCount, tint: "bg-slate-soft/65", text: "text-slate" },
          { label: t.recProgressKpi, val: progressCount, tint: "bg-ochre-soft/65", text: "text-ochre-text" },
          { label: t.recCompletedKpi, val: completedCount, tint: "bg-moss-soft/75", text: "text-moss" },
        ].map((k) => (
          <Card key={k.label} className={cn("p-5 space-y-1.5", k.tint)}>
            <div className="text-xs font-medium text-mortar">{k.label}</div>
            <div className={cn("text-4xl font-extrabold tabular-nums", k.text)}>
              {k.val}
            </div>
          </Card>
        ))}
      </div>

      {/* Collection Request Cards (Large, Simple, Touch-Friendly) */}
      <div className="space-y-4">
        <SectionHeading title={t.recViewRequests} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {jobs.map((job) => {
            const isRejected = job.stage === "rejected";
            const currentIdx = job.stage === "rejected" ? -1 : STAGE_ORDER.indexOf(job.stage);

            return (
              <Card key={job.id} className="overflow-hidden flex flex-col">
                {/* Large clear waste photo */}
                <div className="relative h-48 bg-sand">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={job.imageUrl}
                    alt={job.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                    <MaterialPill materialClass={job.materialClass} compact />
                    <Badge tone="basalt">{job.distanceKm} km {t.away}</Badge>
                  </div>
                  <div className="absolute top-3 right-3">
                    <button
                      type="button"
                      onClick={() => {
                        const p = INITIAL_PASSPORTS[job.passportId];
                        if (p) {
                          onOpenPassport(p);
                          toast({ tone: "passport", title: t.passport, description: p.id });
                        }
                      }}
                      className="inline-flex items-center gap-1 rounded-full bg-alabaster/95 border border-rule-strong px-2.5 py-1 text-[11px] font-semibold text-basalt cursor-pointer"
                    >
                      <FileCheck2 className="h-3.5 w-3.5 text-moss" />
                      {t.openPassport}
                    </button>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div>
                      <h3 className="text-xl font-bold text-basalt">{job.title}</h3>
                      <div className="text-sm text-mortar mt-0.5">{job.siteName}</div>
                    </div>

                    {/* Clear 4-fact grid */}
                    <div className="grid grid-cols-2 gap-3 text-xs rounded-xl bg-paper border border-rule p-3.5">
                      <div className="flex items-center gap-2">
                        <Scale className="h-4 w-4 text-moss shrink-0" />
                        <div>
                          <div className="text-stone">{t.recQuantity}</div>
                          <div className="font-bold text-basalt">{job.estimatedMassTonnes} tonnes</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-terracotta shrink-0" />
                        <div>
                          <div className="text-stone">{t.recCollectionDate}</div>
                          <div className="font-bold text-basalt">{job.collectionDate}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-slate shrink-0" />
                        <div>
                          <div className="text-stone">{t.recLocation}</div>
                          <div className="font-semibold text-basalt truncate">{job.locationLabel}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-moss shrink-0" />
                        <div>
                          <div className="text-stone">Contact</div>
                          <div className="font-semibold text-basalt">{job.contactPhone}</div>
                        </div>
                      </div>
                    </div>

                    {/* Simple 5-Step Progress Tracker */}
                    {!isRejected && (
                      <div className="space-y-2 pt-1">
                        <div className="grid grid-cols-5 gap-1.5">
                          {STAGE_ORDER.map((st, idx) => (
                            <div key={st} className="space-y-1">
                              <div
                                className={cn(
                                  "h-2 rounded-full transition-colors",
                                  idx <= currentIdx ? "bg-moss" : "bg-sand"
                                )}
                              />
                              <div
                                className={cn(
                                  "text-[10px] leading-tight text-center truncate",
                                  idx <= currentIdx ? "text-moss font-semibold" : "text-pebble"
                                )}
                              >
                                {stageLabel(st)}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Large Touch-Friendly Controls */}
                  {job.stage === "new_request" && (
                    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-rule">
                      <Button
                        variant="outline"
                        size="lg"
                        className="w-full"
                        onClick={() => handleReject(job)}
                      >
                        <X className="h-4 w-4" />
                        {t.recRejectJob}
                      </Button>
                      <Button
                        variant="moss"
                        size="lg"
                        className="w-full"
                        onClick={() => handleAccept(job)}
                      >
                        <Check className="h-4 w-4" />
                        {t.recAcceptJob}
                      </Button>
                    </div>
                  )}

                  {isRejected && (
                    <div className="rounded-xl bg-terracotta-soft px-4 py-3 text-sm font-medium text-terracotta-deep">
                      Request rejected
                    </div>
                  )}

                  {(job.stage === "accepted" || job.stage === "on_the_way") && (
                    <Button
                      variant="primary"
                      size="lg"
                      className="w-full"
                      onClick={() => handleAdvanceStage(job)}
                    >
                      <Truck className="h-4 w-4" />
                      {t.recUpdateStatus}:{" "}
                      {stageLabel(STAGE_ORDER[STAGE_ORDER.indexOf(job.stage) + 1])}
                    </Button>
                  )}

                  {job.stage === "collected" && !job.actualWeightReceivedTonnes && (
                    <div className="flex gap-2 pt-2 border-t border-rule">
                      <Input
                        type="number"
                        step={0.1}
                        placeholder={t.recActualWeight}
                        value={weightInputs[job.id] ?? ""}
                        onChange={(e) =>
                          setWeightInputs((prev) => ({ ...prev, [job.id]: e.target.value }))
                        }
                        className="h-11"
                      />
                      <Button variant="moss" size="lg" onClick={() => handleSaveWeight(job)}>
                        {t.recLogWeight}
                      </Button>
                    </div>
                  )}

                  {job.stage === "collected" &&
                    job.actualWeightReceivedTonnes &&
                    !job.listedForBuyers && (
                      <div className="space-y-2.5 pt-2 border-t border-rule">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <Input
                            placeholder={t.recProductName}
                            value={productForms[job.id]?.name ?? ""}
                            onChange={(e) =>
                              setProductForms((prev) => ({
                                ...prev,
                                [job.id]: {
                                  name: e.target.value,
                                  tonnes: prev[job.id]?.tonnes ?? "",
                                  price: prev[job.id]?.price ?? "780",
                                },
                              }))
                            }
                          />
                          <Input
                            type="number"
                            placeholder={t.recOutputQty}
                            value={productForms[job.id]?.tonnes ?? ""}
                            onChange={(e) =>
                              setProductForms((prev) => ({
                                ...prev,
                                [job.id]: {
                                  name: prev[job.id]?.name ?? "",
                                  tonnes: e.target.value,
                                  price: prev[job.id]?.price ?? "780",
                                },
                              }))
                            }
                          />
                          <Input
                            type="number"
                            placeholder={t.recProductPrice}
                            value={productForms[job.id]?.price ?? "780"}
                            onChange={(e) =>
                              setProductForms((prev) => ({
                                ...prev,
                                [job.id]: {
                                  name: prev[job.id]?.name ?? "",
                                  tonnes: prev[job.id]?.tonnes ?? "",
                                  price: e.target.value,
                                },
                              }))
                            }
                          />
                        </div>
                        <Button
                          variant="terracotta"
                          size="lg"
                          className="w-full"
                          onClick={() => handleAddProduct(job)}
                        >
                          <PackagePlus className="h-4 w-4" />
                          {t.recAddProduct}
                        </Button>
                      </div>
                    )}

                  {job.listedForBuyers && (
                    <div className="rounded-xl border border-moss/30 bg-moss-soft px-4 py-3 text-xs font-semibold text-moss flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        {job.processedProductName} · {job.processedOutputTonnes} t ·{" "}
                        {formatINR(job.processedPriceInr ?? 780)}{t.perTonne}
                      </span>
                      <Badge tone="moss">{t.recListed}</Badge>
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Optional Advanced Facility Details */}
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => setShowAdvanced((v) => !v)}
          className="flex items-center justify-between w-full rounded-xl border border-rule bg-alabaster px-5 py-3.5 text-sm font-semibold text-basalt hover:border-moss/40 transition-colors cursor-pointer"
        >
          <span>{t.advancedDetails}</span>
          <ChevronDown className={cn("h-4 w-4 text-moss transition-transform", showAdvanced && "rotate-180")} />
        </button>

        {showAdvanced && (
          <Card className="p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div>
              <Label>Monthly Facility Capacity</Label>
              <div className="font-bold text-basalt text-lg">1,800 tonnes / month</div>
              <div className="text-xs text-stone">640 tonnes currently free</div>
            </div>
            <div>
              <Label>Allowed Contamination Limit</Label>
              <div className="font-bold text-basalt text-lg">Up to 8%</div>
              <div className="text-xs text-stone">Dry concrete, brick &amp; aggregate</div>
            </div>
            <div>
              <Label>Processing Equipment</Label>
              <div className="font-bold text-basalt text-lg">Jaw Crusher &amp; Screen</div>
              <div className="text-xs text-stone">Produces 10 mm / 20 mm / 40 mm RCA</div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
