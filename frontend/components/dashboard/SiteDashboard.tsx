"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Boxes,
  Check,
  ChevronDown,
  Clock,
  FileCheck2,
  MapPin,
  Plus,
  ScanEye,
  Truck,
  Upload,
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
import { AnimatedCounter } from "@/components/motion/MotionPrimitives";
import { useLanguage } from "@/components/layout/LanguageProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { calculateQuantification, MATERIAL_CATALOG, PRIMARY_8_CLASSES } from "@/lib/calculations";
import {
  INITIAL_PASSPORTS,
  INITIAL_SITE_OFFERS,
  type MaterialPassport,
  type SiteIncomingOffer,
} from "@/lib/role-data";
import { useAnalyses, useImpactSummary, useInventory, useNearbyRecyclers } from "@/hooks/useCircuitApi";
import { cn, formatINR } from "@/lib/utils";
import type { MaterialClass, PileGeometryShape } from "@/types";

interface LocalWasteRecord {
  id: string;
  title: string;
  materialClass: MaterialClass;
  location: string;
  volumeM3: number;
  estimatedMassTonnes: number;
  condition: string;
  imageUrl: string;
  addedAt: string;
}

export function SiteDashboard({
  onOpenPassport,
}: {
  onOpenPassport: (p: MaterialPassport) => void;
}) {
  const { t } = useLanguage();
  const { toast, confirm } = useToast();
  const { data: analyses = [] } = useAnalyses();
  const { data: inventory = [] } = useInventory();
  const { data: impact } = useImpactSummary();
  const { data: nearbyRecyclers = [] } = useNearbyRecyclers(20);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [offers, setOffers] = useState<SiteIncomingOffer[]>(INITIAL_SITE_OFFERS);
  const [addedRecords, setAddedRecords] = useState<LocalWasteRecord[]>([]);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const [siteLocation, setSiteLocation] = useState("Andheri East Redevelopment, Mumbai");
  const [recordTitle, setRecordTitle] = useState("");
  const [condition, setCondition] = useState("Dry, sorted");
  const [quickMat, setQuickMat] = useState<MaterialClass>("concrete");
  const [quickShape, setQuickShape] = useState<PileGeometryShape>("conical");
  const [dims, setDims] = useState({ l: 6.4, w: 4.8, h: 1.9 });
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  const latest = analyses[0];

  // Real preserved volumetric estimation logic (V = L×W×H×k, M = V×ρ)
  const quickEst = useMemo(
    () =>
      calculateQuantification({
        lengthM: dims.l,
        widthM: dims.w,
        heightM: dims.h,
        shape: quickShape,
        materialClass: quickMat,
        calibrationMethod: "reference_marker",
      }),
    [dims, quickShape, quickMat]
  );

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoPreview(URL.createObjectURL(file));
    toast({
      tone: "info",
      title: t.sitePhotoReady,
      description: file.name,
    });
  };

  const handleAddWasteRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (dims.l <= 0 || dims.w <= 0 || dims.h <= 0) {
      toast({
        tone: "error",
        title: "Invalid measurements",
        description: "Length, width and height must be greater than zero.",
      });
      return;
    }

    const meta = MATERIAL_CATALOG[quickMat];
    const rec: LocalWasteRecord = {
      id: `SITE-${Math.floor(600 + Math.random() * 399)}`,
      title: recordTitle.trim() || `${meta.label} (${dims.l}×${dims.w}×${dims.h} m)`,
      materialClass: quickMat,
      location: siteLocation,
      volumeM3: quickEst.volumeM3,
      estimatedMassTonnes: quickEst.massTonnes,
      condition,
      imageUrl: photoPreview ?? "/images/cd-waste-pile.jpg",
      addedAt: "Today",
    };
    setAddedRecords((prev) => [rec, ...prev]);
    setRecordTitle("");
    setPhotoPreview(null);
    toast({
      tone: "success",
      title: "Waste record saved",
      description: `${rec.title} · ${rec.estimatedMassTonnes.toFixed(1)} tonnes (${rec.volumeM3.toFixed(1)} m³)`,
    });
  };

  const handleOfferDecision = async (offer: SiteIncomingOffer, decision: "accepted" | "rejected") => {
    const ok = await confirm({
      title: decision === "accepted" ? "Accept collection request?" : "Reject collection request?",
      description:
        decision === "accepted"
          ? `Approve pickup by ${offer.fromName} for ${offer.lotTitle} at ${formatINR(offer.pricePerTonneInr)}/tonne.`
          : `Decline request from ${offer.fromName} for ${offer.lotTitle}.`,
      confirmLabel: decision === "accepted" ? t.siteAccept : t.siteReject,
      cancelLabel: t.cancel,
      tone: decision === "accepted" ? "primary" : "danger",
    });
    if (!ok) return;

    setOffers((prev) =>
      prev.map((o) => (o.id === offer.id ? { ...o, status: decision } : o))
    );
    toast({
      tone: decision === "accepted" ? "success" : "warning",
      title: decision === "accepted" ? "Collection accepted" : "Collection rejected",
      description: `${offer.fromName} has been notified.`,
    });
  };

  const openPassport = (id: string) => {
    const p = INITIAL_PASSPORTS[id];
    if (!p) return;
    onOpenPassport(p);
    toast({
      tone: "passport",
      title: t.passport,
      description: `Opened ${p.id} · ${p.title}`,
    });
  };

  const pendingOffersCount = offers.filter((o) => o.status === "pending").length;
  const addedTonnes = addedRecords.reduce((s, r) => s + r.estimatedMassTonnes, 0);
  const totalGenerated = (impact?.totalMeasuredWasteTonnes ?? 142.8) + addedTonnes;
  const wasteCollected = (impact?.verifiedReusedTonnes ?? 34.6) + (impact?.verifiedRecycledTonnes ?? 58.1);
  const wasteReady = Math.max(0, totalGenerated - wasteCollected);

  return (
    <div className="space-y-6">
      {/* Clean Header + Primary Actions */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-rule">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-basalt">
            {t.siteTitle}
          </h1>
          <p className="text-sm text-mortar max-w-2xl">{t.siteSub}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link href="/analysis">
            <Button variant="moss" size="md" className="shadow-[var(--shadow-glow)]">
              <ScanEye className="h-4 w-4" />
              {t.actAnalysePhoto}
            </Button>
          </Link>
          <a href="#report-waste">
            <Button variant="outline" size="md">
              <Plus className="h-4 w-4" />
              {t.actReportWaste}
            </Button>
          </a>
        </div>
      </div>

      {/* 4 Clear KPI Cards answering the 4 operator questions */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: t.siteReportedKpi, value: totalGenerated, dec: 1, suffix: " t", icon: Boxes, tint: "bg-alabaster" },
          { label: t.siteReadyKpi, value: wasteReady, dec: 1, suffix: " t", icon: Truck, tint: "bg-moss-soft/55" },
          { label: t.siteAttentionKpi, value: pendingOffersCount, dec: 0, suffix: "", icon: Clock, tint: "bg-terracotta-soft/55" },
          { label: t.siteCollectedKpi, value: wasteCollected, dec: 1, suffix: " t", icon: Check, tint: "bg-slate-soft/55" },
        ].map((k) => {
          const Icon = k.icon;
          return (
            <Card key={k.label} className={cn("p-5 hover:shadow-[var(--shadow-draft)] transition-all", k.tint)}>
              <div className="flex items-center justify-between text-xs font-medium text-stone mb-2">
                <span>{k.label}</span>
                <Icon className="h-4 w-4 text-moss shrink-0" />
              </div>
              <div className="text-3xl font-bold text-basalt leading-none tabular-nums">
                <AnimatedCounter value={k.value} decimals={k.dec} suffix={k.suffix} />
              </div>
            </Card>
          );
        })}
      </div>

      {/* Easy 5-Step Reporting Flow */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {[t.siteStep1, t.siteStep2, t.siteStep3, t.siteStep4, t.siteStep5].map((label, i) => (
          <div
            key={label}
            className="flex items-center gap-2 rounded-xl border border-rule bg-alabaster px-3 py-2.5 text-xs font-medium text-basalt"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-moss-soft text-moss font-bold text-[11px]">
              {i + 1}
            </span>
            <span className="truncate">{label}</span>
          </div>
        ))}
      </div>

      {/* Main Split: Report Waste Form + AI Analyser Card */}
      <div id="report-waste" className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <Card className="xl:col-span-7 p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-rule">
            <h2 className="text-xl font-bold text-basalt">{t.siteAddTitle}</h2>
            <Badge tone="moss">Step 1–4</Badge>
          </div>

          <form onSubmit={handleAddWasteRecord} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label htmlFor="s-title">{t.siteRecordName}</Label>
                <Input
                  id="s-title"
                  placeholder="e.g. Slab Concrete Pile B"
                  value={recordTitle}
                  onChange={(e) => setRecordTitle(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="s-loc">{t.siteLocation}</Label>
                <Input
                  id="s-loc"
                  value={siteLocation}
                  onChange={(e) => setSiteLocation(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="s-mat">{t.siteMaterialType}</Label>
                <select
                  id="s-mat"
                  value={quickMat}
                  onChange={(e) => setQuickMat(e.target.value as MaterialClass)}
                  className="h-9 w-full rounded-lg border border-rule-strong bg-paper px-3 text-sm text-basalt"
                >
                  {PRIMARY_8_CLASSES.map((m) => (
                    <option key={m.id} value={m.id}>
                      {MATERIAL_CATALOG[m.id].label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="s-cond">{t.siteCondition}</Label>
                <select
                  id="s-cond"
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                  className="h-9 w-full rounded-lg border border-rule-strong bg-paper px-3 text-sm text-basalt"
                >
                  <option>Dry, sorted</option>
                  <option>Minor mortar dust</option>
                  <option>Wet / uncovered</option>
                  <option>Mixed rubble</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
              <div>
                <Label htmlFor="s-l">Length (m)</Label>
                <Input
                  id="s-l"
                  type="number"
                  step={0.1}
                  value={dims.l}
                  onChange={(e) => setDims((p) => ({ ...p, l: Number(e.target.value) || 0 }))}
                />
              </div>
              <div>
                <Label htmlFor="s-w">Width (m)</Label>
                <Input
                  id="s-w"
                  type="number"
                  step={0.1}
                  value={dims.w}
                  onChange={(e) => setDims((p) => ({ ...p, w: Number(e.target.value) || 0 }))}
                />
              </div>
              <div>
                <Label htmlFor="s-h">Height (m)</Label>
                <Input
                  id="s-h"
                  type="number"
                  step={0.1}
                  value={dims.h}
                  onChange={(e) => setDims((p) => ({ ...p, h: Number(e.target.value) || 0 }))}
                />
              </div>
              <div className="col-span-3 sm:col-span-1">
                <Label htmlFor="s-shape">Shape</Label>
                <select
                  id="s-shape"
                  value={quickShape}
                  onChange={(e) => setQuickShape(e.target.value as PileGeometryShape)}
                  className="h-9 w-full rounded-lg border border-rule-strong bg-paper px-2 text-xs text-basalt"
                >
                  <option value="conical">Conical</option>
                  <option value="triangular_prism">Wedge</option>
                  <option value="rectangular">Bin / Box</option>
                  <option value="irregular">Irregular</option>
                </select>
              </div>
            </div>

            <div className="rounded-xl border border-moss/25 bg-moss-soft/65 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-sm">
              <span>
                Volume: <strong className="text-basalt">{quickEst.volumeM3.toFixed(1)} m³</strong>
              </span>
              <span>
                Estimated Weight: <strong className="text-moss">{quickEst.massTonnes.toFixed(1)} tonnes</strong>
              </span>
              <span className="text-xs text-mortar">
                ({quickEst.confidenceLowTonnes}–{quickEst.confidenceHighTonnes} tonnes)
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoSelect}
                className="hidden"
              />
              <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()}>
                <Upload className="h-4 w-4" />
                {photoPreview ? t.sitePhotoReady : t.siteUploadPhoto}
              </Button>
              <Button type="submit" variant="moss" className="flex-1 sm:flex-none px-6">
                <Plus className="h-4 w-4" />
                {t.siteSaveRecord}
              </Button>
            </div>
          </form>
        </Card>

        {/* AI Photo Analyser Card */}
        <Card className="xl:col-span-5 overflow-hidden flex flex-col">
          <div className="relative h-56 bg-sand overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={latest?.imageUrl ?? "/images/cd-waste-pile.jpg"}
              alt="Latest site waste scan"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#102522]/90 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-5 right-5 text-white">
              <div className="text-xs text-[#7DD6B2] font-medium">Latest AI Scan</div>
              <div className="text-lg font-bold">{latest?.title ?? "Andheri East Yard"}</div>
            </div>
          </div>

          <div className="p-5 flex-1 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-stone">Estimated total</span>
                <span className="font-bold text-basalt">
                  {(latest?.totalMassTonnes ?? 19.25).toFixed(1)} tonnes ({(latest?.totalVolumeM3 ?? 15.3).toFixed(1)} m³)
                </span>
              </div>
              <Link href="/analysis" className="block pt-1">
                <Button variant="primary" className="w-full">
                  <ScanEye className="h-4 w-4" />
                  {t.actAnalysePhoto}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>

            <div className="pt-3 border-t border-rule">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-basalt">{t.siteNearbyRecyclers}</span>
                <Link href="/recyclers" className="text-xs font-medium text-moss hover:underline">
                  {t.siteOpenMap} →
                </Link>
              </div>
              <div className="space-y-2">
                {nearbyRecyclers.slice(0, 2).map((r) => (
                  <div key={r.id} className="flex items-center justify-between text-xs rounded-lg bg-paper border border-rule px-3 py-2">
                    <span className="font-medium text-basalt truncate">{r.name}</span>
                    <span className="text-moss font-semibold shrink-0">{r.distanceKm.toFixed(1)} km</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Collection Requests Cards */}
      <div className="space-y-4">
        <SectionHeading
          title={t.siteCollectionRequests}
          action={<Badge tone="ochre">{pendingOffersCount} pending</Badge>}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {offers.map((offer) => (
            <Card key={offer.id} className="overflow-hidden flex flex-col hover:shadow-[var(--shadow-draft)] transition-all">
              <div className="relative h-36 bg-sand">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={offer.imageUrl} alt={offer.lotTitle} className="h-full w-full object-cover" />
                <div className="absolute top-3 left-3 flex gap-1.5">
                  <MaterialPill materialClass={offer.materialClass} compact />
                  <Badge tone={offer.status === "accepted" ? "moss" : offer.status === "rejected" ? "terracotta" : "ochre"}>
                    {offer.status}
                  </Badge>
                </div>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-1">
                  <div className="font-bold text-basalt">{offer.fromName}</div>
                  <div className="text-xs text-mortar">{offer.lotTitle}</div>
                  <div className="text-xs text-stone flex items-center gap-1 pt-1">
                    <MapPin className="h-3.5 w-3.5 text-terracotta" />
                    {offer.distanceKm} km · {offer.pickupWindow}
                  </div>
                  <div className="text-sm font-bold text-moss pt-1">
                    {formatINR(offer.pricePerTonneInr)}{t.perTonne}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 pt-2 border-t border-rule">
                  <Button variant="ghost" size="sm" onClick={() => openPassport(offer.passportId)}>
                    <FileCheck2 className="h-3.5 w-3.5" />
                    Passport
                  </Button>
                  {offer.status === "pending" && (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => handleOfferDecision(offer, "rejected")}
                      >
                        <X className="h-3.5 w-3.5" />
                        {t.siteReject}
                      </Button>
                      <Button
                        variant="moss"
                        size="sm"
                        className="flex-1"
                        onClick={() => handleOfferDecision(offer, "accepted")}
                      >
                        <Check className="h-3.5 w-3.5" />
                        {t.siteAccept}
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Expandable Reported Waste Details */}
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => setShowAdvanced((v) => !v)}
          className="flex items-center justify-between w-full rounded-xl border border-rule bg-alabaster px-5 py-3.5 text-sm font-semibold text-basalt hover:border-moss/40 transition-colors cursor-pointer"
        >
          <span>{t.siteReportedList} ({addedRecords.length + inventory.slice(0, 5).length})</span>
          <span className="inline-flex items-center gap-1.5 text-xs text-moss">
            {showAdvanced ? t.hideDetails : t.details}
            <ChevronDown className={cn("h-4 w-4 transition-transform", showAdvanced && "rotate-180")} />
          </span>
        </button>

        {showAdvanced && (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-rule bg-limestone font-medium text-stone">
                  <tr>
                    <th className="px-4 py-3">Waste Item</th>
                    <th className="px-4 py-3">Material</th>
                    <th className="px-4 py-3">Quantity</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">{t.passport}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rule">
                  {addedRecords.map((rec) => (
                    <tr key={rec.id} className="bg-moss-soft/35">
                      <td className="px-4 py-3 font-medium text-basalt">{rec.title}</td>
                      <td className="px-4 py-3"><MaterialPill materialClass={rec.materialClass} compact /></td>
                      <td className="px-4 py-3 tabular-nums">{rec.estimatedMassTonnes.toFixed(1)} t ({rec.volumeM3.toFixed(1)} m³)</td>
                      <td className="px-4 py-3"><Badge tone="moss">Ready</Badge></td>
                      <td className="px-4 py-3 text-right text-stone">{rec.id}</td>
                    </tr>
                  ))}
                  {inventory.slice(0, 5).map((lot) => {
                    const pId =
                      lot.id === "lot-501a-concrete"
                        ? "PAS-2026-0501"
                        : lot.id === "lot-502b-brick"
                        ? "PAS-2026-0502"
                        : lot.id === "lot-503c-wood"
                        ? "PAS-2026-0503"
                        : lot.id === "lot-504d-metal"
                        ? "PAS-2026-0504"
                        : "PAS-2026-0505";
                    return (
                      <tr key={lot.id}>
                        <td className="px-4 py-3 font-medium text-basalt">{lot.title}</td>
                        <td className="px-4 py-3"><MaterialPill materialClass={lot.materialClass} compact /></td>
                        <td className="px-4 py-3 tabular-nums">{lot.estimatedMassTonnes.toFixed(1)} t</td>
                        <td className="px-4 py-3">
                          <Badge tone={lot.status === "verified" ? "moss" : "ochre"}>
                            {lot.status === "verified" ? "Collected" : "Pending"}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button variant="outline" size="sm" onClick={() => openPassport(pId)}>
                            <FileCheck2 className="h-3.5 w-3.5" />
                            {pId}
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
