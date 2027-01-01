"use client";

import React, { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertTriangle,
  Box,
  CheckCircle2,
  Eye,
  Layers,
  Ruler,
  ScanEye,
  Sparkles,
  Upload,
} from "lucide-react";
import { useAnalyses, useCreateListing } from "@/hooks/useCircuitApi";
import {
  ClassOverridePicker,
  SegmentationCanvas,
} from "@/components/analysis/SegmentationCanvas";
import {
  Badge,
  Button,
  Card,
  Input,
  Label,
  MaterialPill,
} from "@/components/ui/primitives";
import { Eyebrow } from "@/components/motion/MotionPrimitives";
import {
  calculateQuantification,
  CALIBRATION_UNCERTAINTY,
  MATERIAL_CATALOG,
  SHAPE_FACTORS,
} from "@/lib/calculations";
import { cn } from "@/lib/utils";
import type {
  AiAnalysis,
  CalibrationMethod,
  MaterialClass,
  PileGeometryShape,
} from "@/types";

export default function AnalysisStudioPage() {
  const router = useRouter();
  const { data: fetchedAnalyses = [] } = useAnalyses();
  const createListing = useCreateListing();
  const fileRef = useRef<HTMLInputElement>(null);

  const [overrides, setOverrides] = useState<Record<string, MaterialClass>>({});
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const [customImageUrl, setCustomImageUrl] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showMasks, setShowMasks] = useState(true);
  const [showBoxes, setShowBoxes] = useState(false);
  const [showLabels, setShowLabels] = useState(true);
  const [showCalibration, setShowCalibration] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [publishedToast, setPublishedToast] = useState<string | null>(null);

  // Reference-based quantification state
  const [lengthM, setLengthM] = useState(6.4);
  const [widthM, setWidthM] = useState(4.8);
  const [heightM, setHeightM] = useState(1.9);
  const [shape, setShape] = useState<PileGeometryShape>("conical");
  const [calibration, setCalibration] =
    useState<CalibrationMethod>("reference_marker");

  const baseAnalysis = fetchedAnalyses[activeSceneIndex];

  const analysis: AiAnalysis | null = useMemo(() => {
    if (!baseAnalysis) return null;
    const detections = baseAnalysis.detections.map((det) => {
      const overridden = overrides[det.id];
      const nextClass = overridden ?? det.materialClass;
      const quant = calculateQuantification({
        lengthM,
        widthM,
        heightM,
        shape,
        materialClass: nextClass,
        calibrationMethod: calibration,
        pixelCoverageRatio: det.pixelAreaRatio,
      });
      return {
        ...det,
        materialClass: nextClass,
        manuallyCorrected: overridden !== undefined && overridden !== det.originalClass,
        estimatedVolumeM3: quant.volumeM3,
        estimatedMassTonnes: quant.massTonnes,
      };
    });

    const totalVolumeM3 = Number(
      detections.reduce((s, d) => s + d.estimatedVolumeM3, 0).toFixed(2)
    );
    const totalMassTonnes = Number(
      detections.reduce((s, d) => s + d.estimatedMassTonnes, 0).toFixed(2)
    );
    const u = CALIBRATION_UNCERTAINTY[calibration].uncertaintyPct / 100;

    return {
      ...baseAnalysis,
      imageUrl: customImageUrl ?? baseAnalysis.imageUrl,
      pileShape: shape,
      calibrationMethod: calibration,
      dimensions: { lengthM, widthM, heightM },
      totalVolumeM3,
      totalMassTonnes,
      confidenceLowTonnes: Number((totalMassTonnes * (1 - u)).toFixed(2)),
      confidenceHighTonnes: Number((totalMassTonnes * (1 + u)).toFixed(2)),
      detections,
    };
  }, [baseAnalysis, overrides, lengthM, widthM, heightM, shape, calibration, customImageUrl]);

  const selectedDet = analysis?.detections.find((d) => d.id === selectedId) ?? analysis?.detections[0] ?? null;

  const switchScene = (idx: number) => {
    setActiveSceneIndex(idx);
    setCustomImageUrl(null);
    setSelectedId(null);
    const next = fetchedAnalyses[idx];
    if (next) {
      setLengthM(next.dimensions.lengthM);
      setWidthM(next.dimensions.widthM);
      setHeightM(next.dimensions.heightM);
      setShape(next.pileShape);
      setCalibration(next.calibrationMethod);
    }
    triggerScan();
  };

  const triggerScan = () => {
    setScanning(true);
    setTimeout(() => setScanning(false), 1800);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setCustomImageUrl(url);
    triggerScan();
  };

  const handlePublish = async () => {
    if (!analysis || !selectedDet) return;
    const meta = MATERIAL_CATALOG[selectedDet.materialClass];
    await createListing.mutateAsync({
      lotId: `lot-${Date.now()}`,
      siteName: analysis.siteName,
      organization: "Meridian Civil Contractors",
      title: `${selectedDet.estimatedMassTonnes.toFixed(1)} t ${meta.label} (${analysis.siteName.split("—")[0].trim()})`,
      materialClass: selectedDet.materialClass,
      quantityTonnes: selectedDet.estimatedMassTonnes,
      volumeM3: selectedDet.estimatedVolumeM3,
      qualityGrade: selectedDet.contaminationRisk === "low" ? "A" : "B",
      contaminationPct: selectedDet.contaminationRisk === "low" ? 2.4 : 6.1,
      available: true,
      askingPriceUsd: selectedDet.materialClass === "metal" ? 280 : 22,
      processingRequired: meta.processingNote,
      locationLabel: `${analysis.siteName} · Verified AI Estimate`,
      distanceKm: 5.0,
      lat: 12.9716,
      lng: 77.5946,
      imageUrl: analysis.imageUrl,
      verified: false,
      modelVersion: analysis.modelVersion,
    });
    setPublishedToast(`Published ${selectedDet.estimatedMassTonnes.toFixed(1)} t ${meta.shortLabel} to Marketplace!`);
    setTimeout(() => setPublishedToast(null), 4500);
  };

  if (!analysis) {
    return (
      <div className="p-10 text-center font-mono text-sm text-stone">
        Loading AI Analysis Studio...
      </div>
    );
  }

  const totalCo2eTonnes = analysis.detections.reduce(
    (sum, d) =>
      sum + (d.estimatedMassTonnes * MATERIAL_CATALOG[d.materialClass].emissionFactorKgCo2ePerT) / 1000,
    0
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-rule">
        <div className="space-y-2">
          <Eyebrow index="02">Material Assessment</Eyebrow>
          <h1 className="font-serif text-3xl sm:text-4xl tracking-[-0.025em] text-basalt">
            Inspect Material &amp; Volumetric Calibration
          </h1>
          <p className="text-sm text-mortar max-w-2xl">
            Inspect waste pile segmentation masks, correct low-confidence regions
            manually, and verify reference-based volume and weight ranges before listing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileRef}
            type="file"
            accept="image/*,video/*"
            onChange={handleFileUpload}
            className="hidden"
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => fileRef.current?.click()}
          >
            <Upload className="h-3.5 w-3.5" />
            Inspect Photo / Video
          </Button>
          <Button variant="terracotta" size="sm" onClick={triggerScan}>
            <Sparkles className="h-3.5 w-3.5" />
            Analyze Waste
          </Button>
        </div>
      </div>

      {/* Industrial Inspection Dropzone Strip */}
      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        className="w-full corner-ticks rounded-[3px] border border-dashed border-rule-strong bg-limestone/45 hover:bg-limestone/80 hover:border-moss px-5 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-left transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-3.5">
          <div className="h-10 w-10 rounded-[2px] border border-rule-strong bg-alabaster flex items-center justify-center text-moss shrink-0">
            <ScanEye className="h-5 w-5" />
          </div>
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.12em] font-semibold text-basalt">
              Inspect Material — Drop Site Photo or Walkthrough Video
            </div>
            <div className="text-xs text-mortar mt-0.5">
              Include a 60×60 cm marker, 2.0 m range pole, or enter L×W×H dimensions for calibrated tonnage.
            </div>
          </div>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-moss border border-moss/35 bg-moss-soft px-2.5 py-1 rounded-[2px] shrink-0">
          Select File
        </span>
      </button>

      {/* Published toast */}
      <AnimatePresence>
        {publishedToast && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex items-center justify-between gap-3 rounded-xl border border-moss/35 bg-moss-soft px-4 py-3 text-sm text-moss"
          >
            <span className="flex items-center gap-2 font-medium">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {publishedToast}
            </span>
            <Button
              variant="moss"
              size="sm"
              onClick={() => router.push("/marketplace")}
            >
              View Listing
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scene selector & overlay toggles */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {fetchedAnalyses.map((sc, i) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => switchScene(i)}
              className={cn(
                "flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all cursor-pointer",
                activeSceneIndex === i && !customImageUrl
                  ? "border-basalt bg-basalt text-alabaster"
                  : "border-rule bg-alabaster text-mortar hover:bg-limestone"
              )}
            >
              <ScanEye className="h-3.5 w-3.5" />
              <span className="whitespace-nowrap">{sc.title}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
          {[
            { label: "Masks", active: showMasks, toggle: () => setShowMasks((v) => !v), icon: Layers },
            { label: "Boxes", active: showBoxes, toggle: () => setShowBoxes((v) => !v), icon: Box },
            { label: "Labels", active: showLabels, toggle: () => setShowLabels((v) => !v), icon: Eye },
            { label: "Scale Ref", active: showCalibration, toggle: () => setShowCalibration((v) => !v), icon: Ruler },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.label}
                type="button"
                onClick={t.toggle}
                className={cn(
                  "inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 transition-colors cursor-pointer",
                  t.active
                    ? "border-moss/40 bg-moss-soft text-moss"
                    : "border-rule bg-alabaster text-stone hover:text-basalt"
                )}
              >
                <Icon className="h-3 w-3" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split Workbench */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Canvas + Breakdown table */}
        <div className="xl:col-span-8 space-y-5">
          <SegmentationCanvas
            analysis={analysis}
            selectedId={selectedDet?.id ?? null}
            onSelect={setSelectedId}
            showMasks={showMasks}
            showBoxes={showBoxes}
            showLabels={showLabels}
            showCalibration={showCalibration}
            scanning={scanning}
          />

          {/* Detected Instances Table */}
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-rule bg-limestone/45">
              <div>
                <h2 className="font-serif text-lg text-basalt">
                  Segmented Material Regions
                </h2>
                <div className="font-mono text-[10.5px] text-stone">
                  {analysis.calibrationReference}
                </div>
              </div>
              <Badge tone="neutral">
                {analysis.detections.length} instances
              </Badge>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-rule bg-paper/70 font-mono text-[10px] uppercase tracking-[0.12em] text-stone">
                  <tr>
                    <th className="px-4 py-2.5">Material Class</th>
                    <th className="px-4 py-2.5">Confidence</th>
                    <th className="px-4 py-2.5">Area Share</th>
                    <th className="px-4 py-2.5">Est. Volume</th>
                    <th className="px-4 py-2.5">Est. Mass</th>
                    <th className="px-4 py-2.5">Contam.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rule">
                  {analysis.detections.map((det) => {
                    const isSelected = selectedDet?.id === det.id;
                    const isLow = det.confidence < 0.55;
                    return (
                      <tr
                        key={det.id}
                        onClick={() => setSelectedId(det.id)}
                        className={cn(
                          "cursor-pointer transition-colors",
                          isSelected ? "bg-moss-soft/45" : "hover:bg-limestone/50"
                        )}
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <MaterialPill materialClass={det.materialClass} compact />
                            {det.manuallyCorrected && (
                              <span className="font-mono text-[9.5px] text-moss">
                                (edited)
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono tabular-nums">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1",
                              isLow ? "text-ochre font-semibold" : "text-basalt"
                            )}
                          >
                            {isLow && <AlertTriangle className="h-3 w-3" />}
                            {(det.confidence * 100).toFixed(0)}%
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono text-mortar tabular-nums">
                          {(det.pixelAreaRatio * 100).toFixed(0)}%
                        </td>
                        <td className="px-4 py-3 font-mono text-mortar tabular-nums">
                          {det.estimatedVolumeM3.toFixed(2)} m³
                        </td>
                        <td className="px-4 py-3 font-mono font-semibold text-basalt tabular-nums">
                          {det.estimatedMassTonnes.toFixed(2)} t
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            tone={
                              det.contaminationRisk === "low"
                                ? "moss"
                                : det.contaminationRisk === "moderate"
                                ? "ochre"
                                : "terracotta"
                            }
                          >
                            {det.contaminationRisk}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Right: Inspector + Reference Quantification */}
        <div className="xl:col-span-4 space-y-5">
          {/* Selected Region Inspector & Manual Reclassify */}
          {selectedDet && (
            <Card className="p-5 space-y-4">
              <div className="flex items-start justify-between gap-2 pb-3 border-b border-rule">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-stone">
                    Selected Instance · {selectedDet.id}
                  </div>
                  <div className="mt-1">
                    <MaterialPill materialClass={selectedDet.materialClass} />
                  </div>
                </div>
                <div className="text-right font-mono">
                  <div className="text-lg font-semibold text-basalt tabular-nums">
                    {selectedDet.estimatedMassTonnes.toFixed(2)} t
                  </div>
                  <div className="text-[10px] text-stone">
                    {Math.round(selectedDet.confidence * 100)}% conf
                  </div>
                </div>
              </div>

              {selectedDet.materialClass === "unknown" && (
                <div className="flex gap-2.5 rounded-[2px] border border-ochre/40 bg-ochre-soft/75 p-3 text-xs text-ochre-text">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>
                    Held below confidence threshold (0.55). Rather than forcing
                    a guess, please manually assign the correct material class
                    below.
                  </span>
                </div>
              )}

              <div>
                <Label>Manual Class Correction</Label>
                <ClassOverridePicker
                  detection={selectedDet}
                  onChange={(nextClass) =>
                    setOverrides((prev) => ({ ...prev, [selectedDet.id]: nextClass }))
                  }
                />
              </div>

              <div className="rounded-lg bg-paper border border-rule p-3 text-xs text-mortar leading-relaxed">
                <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-stone block mb-1">
                  Rule-Based Recommendation
                </span>
                {MATERIAL_CATALOG[selectedDet.materialClass].recyclingSuitability}
              </div>

              <Button
                variant="moss"
                className="w-full"
                onClick={handlePublish}
                disabled={createListing.isPending || selectedDet.materialClass === "unknown"}
              >
                {createListing.isPending
                  ? "Publishing..."
                  : "Publish Lot to Marketplace"}
              </Button>
            </Card>
          )}

          {/* Reference-Based Calibration Form */}
          <Card className="p-5 space-y-4">
            <div className="pb-3 border-b border-rule">
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-stone">
                Quantification Inputs
              </div>
              <h3 className="font-serif text-lg text-basalt">
                V = L × W × H × k · M = V × ρ
              </h3>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <Label htmlFor="dim-l">L (m)</Label>
                <Input
                  id="dim-l"
                  type="number"
                  step={0.1}
                  min={0.5}
                  value={lengthM}
                  onChange={(e) => setLengthM(Number(e.target.value) || 0.5)}
                  className="font-mono h-9 text-xs"
                />
              </div>
              <div>
                <Label htmlFor="dim-w">W (m)</Label>
                <Input
                  id="dim-w"
                  type="number"
                  step={0.1}
                  min={0.5}
                  value={widthM}
                  onChange={(e) => setWidthM(Number(e.target.value) || 0.5)}
                  className="font-mono h-9 text-xs"
                />
              </div>
              <div>
                <Label htmlFor="dim-h">H (m)</Label>
                <Input
                  id="dim-h"
                  type="number"
                  step={0.1}
                  min={0.2}
                  value={heightM}
                  onChange={(e) => setHeightM(Number(e.target.value) || 0.2)}
                  className="font-mono h-9 text-xs"
                />
              </div>
            </div>

            <div>
              <Label>Pile Geometry (Shape Factor k)</Label>
              <select
                value={shape}
                onChange={(e) => setShape(e.target.value as PileGeometryShape)}
                className="h-9 w-full rounded-[3px] border border-rule-strong bg-paper px-3 text-xs text-basalt focus:border-moss focus:outline-none"
              >
                {(Object.keys(SHAPE_FACTORS) as PileGeometryShape[]).map((k) => (
                  <option key={k} value={k}>
                    {SHAPE_FACTORS[k].label} (k = {SHAPE_FACTORS[k].k})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <Label>Reference Calibration Method</Label>
              <select
                value={calibration}
                onChange={(e) => setCalibration(e.target.value as CalibrationMethod)}
                className="h-9 w-full rounded-[3px] border border-rule-strong bg-paper px-3 text-xs text-basalt focus:border-moss focus:outline-none"
              >
                {(Object.keys(CALIBRATION_UNCERTAINTY) as CalibrationMethod[]).map(
                  (c) => (
                    <option key={c} value={c}>
                      {CALIBRATION_UNCERTAINTY[c].label} ({CALIBRATION_UNCERTAINTY[c].badge})
                    </option>
                  )
                )}
              </select>
            </div>

            <div className="rounded-xl bg-limestone/80 border border-rule p-4 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-stone">Total Volume</span>
                <span className="font-mono font-semibold text-basalt tabular-nums">
                  {analysis.totalVolumeM3.toFixed(2)} m³
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-stone">Total Mass</span>
                <span className="font-mono font-semibold text-moss tabular-nums">
                  {analysis.totalMassTonnes.toFixed(2)} t
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-stone">Confidence Range</span>
                <span className="font-mono text-mortar tabular-nums">
                  {analysis.confidenceLowTonnes} – {analysis.confidenceHighTonnes} t
                </span>
              </div>
              <div className="flex justify-between text-xs pt-2 border-t border-rule">
                <span className="text-stone">Est. CO₂e Savings</span>
                <span className="font-mono font-semibold text-terracotta-deep tabular-nums">
                  {totalCo2eTonnes.toFixed(2)} t CO₂e
                </span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
