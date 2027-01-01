"use client";

import React, { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  MapPin,
  RotateCcw,
  SlidersHorizontal,
  X,
  XCircle,
} from "lucide-react";
import {
  useCreateRequest,
  useListings,
  useMatches,
} from "@/hooks/useCircuitApi";
import {
  Badge,
  Button,
  Card,
  Input,
  Label,
  MaterialPill,
  Textarea,
} from "@/components/ui/primitives";
import { Eyebrow } from "@/components/motion/MotionPrimitives";
import {
  DEFAULT_MATCH_WEIGHTS,
  normalizeWeights,
  PRIMARY_8_CLASSES,
} from "@/lib/calculations";
import {
  materialRequestSchema,
  type MaterialRequestFormValues,
} from "@/lib/schemas";
import { cn } from "@/lib/utils";
import type { MarketplaceListing, MatchingWeights, MaterialClass } from "@/types";

export default function MarketplacePage() {
  const [tab, setTab] = useState<"matches" | "listings">("matches");
  const [weights, setWeights] = useState<MatchingWeights>(DEFAULT_MATCH_WEIGHTS);
  const [materialFilter, setMaterialFilter] = useState<"all" | MaterialClass>("all");
  const [showIneligible, setShowIneligible] = useState(true);
  const [requestTarget, setRequestTarget] = useState<MarketplaceListing | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const { data: matches = [] } = useMatches(weights);
  const { data: listings = [] } = useListings();
  const createRequest = useCreateRequest();

  const norm = useMemo(() => normalizeWeights(weights), [weights]);

  const filteredMatches = useMemo(
    () =>
      matches.filter((m) => {
        if (!showIneligible && !m.filters.eligible) return false;
        if (materialFilter !== "all" && m.sourceMaterial !== materialFilter)
          return false;
        return true;
      }),
    [matches, showIneligible, materialFilter]
  );

  const filteredListings = useMemo(
    () =>
      listings.filter((l) =>
        materialFilter === "all" ? true : l.materialClass === materialFilter
      ),
    [listings, materialFilter]
  );

  const form = useForm<MaterialRequestFormValues>({
    resolver: zodResolver(materialRequestSchema),
    defaultValues: {
      requesterName: "Project C — Northgate Transit Plaza",
      requestedTonnes: 8.0,
      offeredPricePerTonne: 22,
      pickupWindow: "06 Jan 2027 · 08:00–12:00",
      notes: "",
    },
  });

  const openRequestModal = (listing: MarketplaceListing) => {
    setRequestTarget(listing);
    form.reset({
      requesterName: "Project C — Northgate Transit Plaza",
      requestedTonnes: Math.min(listing.quantityTonnes, 8.0),
      offeredPricePerTonne: listing.askingPriceUsd ?? 0,
      pickupWindow: "06 Jan 2027 · 08:00–12:00",
      notes: "",
    });
  };

  const onSubmitRequest = async (values: MaterialRequestFormValues) => {
    if (!requestTarget) return;
    await createRequest.mutateAsync({
      listingId: requestTarget.id,
      listingTitle: requestTarget.title,
      materialClass: requestTarget.materialClass,
      requesterName: values.requesterName,
      requesterType: "project_owner",
      supplierSite: requestTarget.siteName,
      requestedTonnes: values.requestedTonnes,
      offeredPricePerTonne: values.offeredPricePerTonne,
      pickupWindow: values.pickupWindow,
      notes: values.notes ?? "",
    });
    setSuccessMsg(
      `Request sent for ${values.requestedTonnes} t of ${requestTarget.materialClass}. Track it under Requests & Deals.`
    );
    setRequestTarget(null);
    setTimeout(() => setSuccessMsg(null), 5000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-rule">
        <div className="space-y-2">
          <Eyebrow index="04">Circular Reuse Marketplace</Eyebrow>
          <h1 className="font-serif text-3xl sm:text-4xl tracking-[-0.025em] text-basalt">
            Two-Sided Material Matching
          </h1>
          <p className="text-sm text-mortar max-w-2xl">
            Hard eligibility filters run first; eligible recyclers and active
            building projects are ranked live using configurable suitability weights.
          </p>
        </div>

        <div className="inline-flex rounded-[3px] border border-rule-strong bg-limestone p-1 shrink-0">
          {(["matches", "listings"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={cn(
                "relative rounded-[2px] px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] font-medium transition-colors cursor-pointer",
                tab === t ? "text-alabaster" : "text-mortar hover:text-basalt"
              )}
            >
              {tab === t && (
                <motion.span
                  layoutId="market-tab-bg"
                  className="absolute inset-0 rounded-[2px] bg-basalt"
                  transition={{ type: "spring", stiffness: 360, damping: 30 }}
                />
              )}
              <span className="relative z-10">
                {t === "matches" ? "Ranked Matches" : "Available Listings"}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Confirmation banner */}
      <AnimatePresence>
        {successMsg && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex items-center gap-2 rounded-xl border border-moss/30 bg-moss-soft px-4 py-3 text-sm text-moss font-medium"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {successMsg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Material Filter Row */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setMaterialFilter("all")}
          className={cn(
            "rounded-[2px] border px-3 py-1 font-mono text-[10.5px] uppercase tracking-[0.06em] font-medium cursor-pointer transition-colors",
            materialFilter === "all"
              ? "border-basalt bg-basalt text-alabaster"
              : "border-rule bg-alabaster text-mortar hover:bg-limestone"
          )}
        >
          All Materials
        </button>
        {PRIMARY_8_CLASSES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMaterialFilter(m.id)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-[2px] border px-2.5 py-1 font-mono text-[10.5px] font-medium cursor-pointer transition-colors",
              materialFilter === m.id
                ? "border-basalt bg-basalt text-alabaster"
                : "border-rule bg-alabaster text-mortar hover:bg-limestone"
            )}
          >
            <span
              className="h-2 w-2 rounded-[1px]"
              style={{
                backgroundColor: materialFilter === m.id ? "var(--c-alabaster)" : m.color,
              }}
            />
            {m.shortLabel}
          </button>
        ))}
      </div>

      {tab === "matches" ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Interactive Weight Sliders */}
          <Card className="xl:col-span-4 p-5 space-y-5 xl:sticky xl:top-24">
            <div className="flex items-center justify-between pb-3 border-b border-rule">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-moss" />
                <h2 className="font-serif text-lg text-basalt">Matching Weights</h2>
              </div>
              <button
                type="button"
                onClick={() => setWeights(DEFAULT_MATCH_WEIGHTS)}
                className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.1em] text-stone hover:text-basalt cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            </div>

            <div className="rounded-lg border border-rule bg-paper px-3 py-2.5 font-mono text-[10.5px] text-basalt leading-relaxed">
              S = {norm.material.toFixed(2)}M + {norm.quantity.toFixed(2)}Q +{" "}
              {norm.proximity.toFixed(2)}G + {norm.quality.toFixed(2)}C +{" "}
              {norm.processing.toFixed(2)}P
            </div>

            <div className="space-y-4">
              {(
                [
                  { key: "material", label: "Material compatibility (M)", color: "#285643" },
                  { key: "quantity", label: "Quantity compatibility (Q)", color: "#355E6B" },
                  { key: "proximity", label: "Geographical proximity (G)", color: "#C44A2D" },
                  { key: "quality", label: "Quality / contamination (C)", color: "#C78926" },
                  { key: "processing", label: "Processing capability (P)", color: "#8B6448" },
                ] as const
              ).map((item) => (
                <div key={item.key} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-mortar">{item.label}</span>
                    <span
                      className="font-mono font-semibold tabular-nums"
                      style={{ color: item.color }}
                    >
                      {Math.round(norm[item.key] * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={0.6}
                    step={0.05}
                    value={weights[item.key]}
                    onChange={(e) =>
                      setWeights((prev) => ({
                        ...prev,
                        [item.key]: Number(e.target.value),
                      }))
                    }
                    className="w-full accent-[#285643] cursor-pointer"
                  />
                </div>
              ))}
            </div>

            <label className="flex items-center gap-2 pt-3 border-t border-rule text-xs text-mortar cursor-pointer">
              <input
                type="checkbox"
                checked={showIneligible}
                onChange={(e) => setShowIneligible(e.target.checked)}
                className="accent-[#285643]"
              />
              Show candidates excluded by hard eligibility filters
            </label>
          </Card>

          {/* Ranked Match Cards */}
          <div className="xl:col-span-8 space-y-4">
            {filteredMatches.map((m, idx) => (
              <motion.div
                key={m.id}
                layout
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              >
                <Card
                  className={cn(
                    "p-5 transition-all",
                    m.filters.eligible
                      ? "hover:border-moss/50 hover:shadow-[var(--shadow-draft)]"
                      : "opacity-75 bg-limestone/60 border-dashed"
                  )}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-2 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          tone={
                            !m.filters.eligible
                              ? "terracotta"
                              : idx === 0
                              ? "moss"
                              : "neutral"
                          }
                        >
                          {m.filters.eligible
                            ? `Rank #${idx + 1} · ${m.targetType}`
                            : "Filtered Out"}
                        </Badge>
                        <MaterialPill materialClass={m.sourceMaterial} compact />
                        <span className="font-mono text-[11px] text-stone inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {m.distanceKm.toFixed(1)} km
                        </span>
                      </div>

                      <h3 className="font-serif text-xl text-basalt">
                        {m.targetName}
                      </h3>
                      <p className="text-xs text-mortar">
                        Matched with <strong className="text-basalt">{m.sourceTitle}</strong> —{" "}
                        {m.rationale}
                      </p>
                    </div>

                    <div className="sm:text-right shrink-0">
                      <div
                        className={cn(
                          "font-serif text-4xl font-semibold tabular-nums leading-none",
                          m.filters.eligible ? "text-moss" : "text-pebble"
                        )}
                      >
                        {m.weightedScore.toFixed(1)}
                      </div>
                      <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-stone mt-1">
                        Suitability / 100
                      </div>
                      {m.filters.eligible && (
                        <div className="font-mono text-[10.5px] text-terracotta-deep mt-1">
                          ~{(m.estimatedCo2eSavedKg / 1000).toFixed(2)} t CO₂e
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Factor mini bars */}
                  <div className="grid grid-cols-5 gap-2.5 mt-4 pt-4 border-t border-rule">
                    {(
                      [
                        ["M", m.scores.material, "#285643"],
                        ["Q", m.scores.quantity, "#355E6B"],
                        ["G", m.scores.proximity, "#C44A2D"],
                        ["C", m.scores.quality, "#C78926"],
                        ["P", m.scores.processing, "#8B6448"],
                      ] as const
                    ).map(([label, val, color]) => (
                      <div key={label}>
                        <div className="flex justify-between font-mono text-[10px] mb-1">
                          <span className="text-stone">{label}</span>
                          <span className="text-basalt font-medium">{val}</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-sand overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{ width: `${val}%`, backgroundColor: color }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Hard eligibility filter chips */}
                  <div className="flex flex-wrap items-center justify-between gap-2 mt-4 pt-3 border-t border-rule/70">
                    <div className="flex flex-wrap gap-1.5 font-mono text-[10px]">
                      {[
                        ["Material", m.filters.materialAccepted],
                        ["Available", m.filters.listingAvailable],
                        ["Quality", m.filters.qualityMet],
                        ["Quantity", m.filters.quantityCompatible],
                        ["Processing", m.filters.processingSupported],
                      ].map(([name, ok]) => (
                        <span
                          key={name as string}
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full px-2 py-0.5 border",
                            ok
                              ? "border-moss/25 bg-moss-soft/70 text-moss"
                              : "border-terracotta/30 bg-terracotta-soft text-terracotta-deep"
                          )}
                        >
                          {ok ? (
                            <CheckCircle2 className="h-2.5 w-2.5" />
                          ) : (
                            <XCircle className="h-2.5 w-2.5" />
                          )}
                          {name as string}
                        </span>
                      ))}
                    </div>

                    {m.filters.eligible && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const matchListing =
                            listings.find((l) => l.lotId === m.sourceLotId) ??
                            listings[0];
                          if (matchListing) openRequestModal(matchListing);
                        }}
                      >
                        Send Material Request
                      </Button>
                    )}
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      ) : (
        /* Listings Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredListings.map((listing) => (
            <Card
              key={listing.id}
              className="overflow-hidden flex flex-col hover:border-rule-strong hover:shadow-[var(--shadow-draft)] transition-all"
            >
              <div className="relative h-40 overflow-hidden bg-sand">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={listing.imageUrl}
                  alt={listing.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute top-3 left-3 flex gap-1.5">
                  <MaterialPill materialClass={listing.materialClass} compact />
                  {listing.verified && <Badge tone="moss">Verified</Badge>}
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-1.5">
                  <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-stone">
                    {listing.organization}
                  </div>
                  <h3 className="font-serif text-lg text-basalt leading-snug">
                    {listing.title}
                  </h3>
                  <div className="text-xs text-mortar flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-moss shrink-0" />
                    {listing.locationLabel}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 py-2.5 border-y border-rule font-mono text-xs">
                  <div>
                    <span className="text-[9.5px] uppercase text-stone block">
                      Mass
                    </span>
                    <span className="font-semibold text-basalt">
                      {listing.quantityTonnes.toFixed(1)} t
                    </span>
                  </div>
                  <div>
                    <span className="text-[9.5px] uppercase text-stone block">
                      Grade
                    </span>
                    <span className="font-semibold text-basalt">
                      {listing.qualityGrade} ({listing.contaminationPct}%)
                    </span>
                  </div>
                  <div>
                    <span className="text-[9.5px] uppercase text-stone block">
                      Price
                    </span>
                    <span className="font-semibold text-moss">
                      {listing.askingPriceUsd ? `$${listing.askingPriceUsd}/t` : "Free"}
                    </span>
                  </div>
                </div>

                <Button
                  variant="primary"
                  size="sm"
                  className="w-full"
                  onClick={() => openRequestModal(listing)}
                >
                  Request Material
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Request Modal (React Hook Form + Zod) */}
      <AnimatePresence>
        {requestTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-basalt/45 p-4 backdrop-blur-[2px]"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="w-full max-w-lg rounded-[4px] border border-rule-strong bg-alabaster p-6 shadow-[var(--shadow-float)]"
            >
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-rule">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-stone">
                    POST /api/v1/requests
                  </div>
                  <h3 className="font-serif text-xl text-basalt mt-0.5">
                    Request Material Transfer
                  </h3>
                  <div className="text-xs text-mortar mt-1">{requestTarget.title}</div>
                </div>
                <button
                  type="button"
                  onClick={() => setRequestTarget(null)}
                  className="rounded-md p-1 text-stone hover:bg-limestone cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form
                onSubmit={form.handleSubmit(onSubmitRequest)}
                className="space-y-4 mt-4"
              >
                <div>
                  <Label htmlFor="req-org">Requester Organization / Project</Label>
                  <Input id="req-org" {...form.register("requesterName")} />
                  {form.formState.errors.requesterName && (
                    <p className="text-[11px] text-terracotta mt-1">
                      {form.formState.errors.requesterName.message}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="req-tonnes">Quantity (tonnes)</Label>
                    <Input
                      id="req-tonnes"
                      type="number"
                      step={0.1}
                      {...form.register("requestedTonnes")}
                    />
                    {form.formState.errors.requestedTonnes && (
                      <p className="text-[11px] text-terracotta mt-1">
                        {form.formState.errors.requestedTonnes.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="req-price">Offer ($ / tonne)</Label>
                    <Input
                      id="req-price"
                      type="number"
                      step={1}
                      {...form.register("offeredPricePerTonne")}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="req-window">Preferred Pickup Window</Label>
                  <Input id="req-window" {...form.register("pickupWindow")} />
                </div>

                <div>
                  <Label htmlFor="req-notes">Transport / Processing Notes</Label>
                  <Textarea
                    id="req-notes"
                    rows={2}
                    placeholder="Tipper truck size, split runs, crushing requirement..."
                    {...form.register("notes")}
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setRequestTarget(null)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="moss"
                    disabled={createRequest.isPending}
                  >
                    {createRequest.isPending ? "Sending..." : "Submit Request"}
                  </Button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
