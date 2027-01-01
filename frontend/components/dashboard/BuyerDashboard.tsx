"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  FileCheck2,
  MapPin,
  PackageCheck,
  Search,
  ShoppingBag,
  Truck,
} from "lucide-react";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Label,
  MaterialPill,
  SectionHeading,
} from "@/components/ui/primitives";
import { useLanguage } from "@/components/layout/LanguageProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { MATERIAL_CATALOG, PRIMARY_8_CLASSES } from "@/lib/calculations";
import {
  INITIAL_BUYER_ITEMS,
  INITIAL_BUYER_ORDERS,
  INITIAL_PASSPORTS,
  type BuyerMarketplaceItem,
  type BuyerOrder,
  type MaterialPassport,
} from "@/lib/role-data";
import { formatINR } from "@/lib/utils";
import type { MaterialClass } from "@/types";

const GRADE_RANK = { A: 3, B: 2, C: 1 };

export function BuyerDashboard({
  onOpenPassport,
}: {
  onOpenPassport: (p: MaterialPassport) => void;
}) {
  const { t } = useLanguage();
  const { toast, confirm } = useToast();

  const [query, setQuery] = useState("");
  const [cityFilter, setCityFilter] = useState("all");
  const [materialNeeded, setMaterialNeeded] = useState<"all" | MaterialClass>("all");
  const [minQuality, setMinQuality] = useState<"A" | "B" | "C">("C");
  const [maxPrice, setMaxPrice] = useState(45000);

  const [orders, setOrders] = useState<BuyerOrder[]>(INITIAL_BUYER_ORDERS);
  const [useNotes, setUseNotes] = useState<Record<string, string>>({});

  const cities = useMemo(
    () => Array.from(new Set(INITIAL_BUYER_ITEMS.map((i) => i.city))),
    []
  );

  const filteredItems = useMemo(() => {
    return INITIAL_BUYER_ITEMS.filter((item) => {
      if (materialNeeded !== "all" && item.materialClass !== materialNeeded) return false;
      if (cityFilter !== "all" && item.city !== cityFilter) return false;
      if (GRADE_RANK[item.qualityGrade] < GRADE_RANK[minQuality]) return false;
      if (item.pricePerTonneInr > maxPrice) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          item.city.toLowerCase().includes(q) ||
          item.sellerName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [query, cityFilter, materialNeeded, minQuality, maxPrice]);

  const handleRequestMaterial = async (item: BuyerMarketplaceItem) => {
    const qty = Math.min(item.availableTonnes, 4);
    const ok = await confirm({
      title: "Send material request?",
      description: `Request ${qty} tonnes of ${item.title} from ${item.sellerName} (${formatINR(item.pricePerTonneInr)}/tonne). Payment is coordinated directly after supplier confirmation.`,
      confirmLabel: t.buyRequestMaterial,
      cancelLabel: t.cancel,
    });
    if (!ok) return;

    const newOrder: BuyerOrder = {
      id: `REQ-${Math.floor(8900 + Math.random() * 900)}`,
      passportId: item.passportId,
      itemId: item.id,
      title: item.title,
      materialClass: item.materialClass,
      sourceType: item.sourceType,
      sellerName: item.sellerName,
      quantityTonnes: qty,
      pricePerTonneInr: item.pricePerTonneInr,
      orderedAt: "01/01/2027",
      deliveryStatus: "requested",
      destinationSite: item.city,
      receiptConfirmed: false,
    };
    setOrders((prev) => [newOrder, ...prev]);
    toast({
      tone: "success",
      title: "Purchase request submitted",
      description: `${item.sellerName} will confirm availability shortly.`,
    });
  };

  const handleConfirmUse = (order: BuyerOrder) => {
    const note = useNotes[order.id]?.trim() || "Received and used on project site.";
    setOrders((prev) =>
      prev.map((o) =>
        o.id === order.id
          ? { ...o, deliveryStatus: "confirmed_used", receiptConfirmed: true, useNote: note }
          : o
      )
    );
    toast({
      tone: "success",
      title: t.buyVerifiedUse,
      description: `${order.id} recorded on Material Passport.`,
    });
  };

  const openPassport = (id: string) => {
    const p = INITIAL_PASSPORTS[id];
    if (!p) return;
    onOpenPassport(p);
    toast({ tone: "passport", title: t.passport, description: p.id });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-5 border-b border-rule space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold text-basalt">{t.buyTitle}</h1>
        <p className="text-sm text-mortar max-w-2xl">{t.buySub}</p>
      </div>

      {/* Simple Filter Bar */}
      <Card className="p-4 sm:p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <Label htmlFor="b-search">Search</Label>
            <div className="relative">
              <Search className="h-4 w-4 text-pebble absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                id="b-search"
                placeholder={t.buySearch}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="b-mat">{t.buyMaterial}</Label>
            <select
              id="b-mat"
              value={materialNeeded}
              onChange={(e) => setMaterialNeeded(e.target.value as "all" | MaterialClass)}
              className="h-9 w-full rounded-lg border border-rule-strong bg-paper px-3 text-xs text-basalt"
            >
              <option value="all">{t.allMaterials}</option>
              {PRIMARY_8_CLASSES.map((m) => (
                <option key={m.id} value={m.id}>{MATERIAL_CATALOG[m.id].label}</option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="b-city">{t.buyLocation}</Label>
            <select
              id="b-city"
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="h-9 w-full rounded-lg border border-rule-strong bg-paper px-3 text-xs text-basalt"
            >
              <option value="all">All Cities</option>
              {cities.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="b-qual">{t.buyQuality}</Label>
            <select
              id="b-qual"
              value={minQuality}
              onChange={(e) => setMinQuality(e.target.value as "A" | "B" | "C")}
              className="h-9 w-full rounded-lg border border-rule-strong bg-paper px-3 text-xs text-basalt"
            >
              <option value="C">Any Grade</option>
              <option value="B">Grade B+</option>
              <option value="A">Grade A only</option>
            </select>
          </div>
          <div>
            <Label htmlFor="b-price">{t.buyMaxPrice}</Label>
            <Input
              id="b-price"
              type="number"
              step={500}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value) || 45000)}
            />
          </div>
        </div>
      </Card>

      {/* Image-Led Marketplace Cards */}
      {filteredItems.length === 0 ? (
        <EmptyState
          icon={<Search className="h-5 w-5" />}
          title={t.buyNoMatches}
          description="Try increasing your budget or selecting All Cities."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setQuery("");
                setCityFilter("all");
                setMaterialNeeded("all");
                setMinQuality("C");
                setMaxPrice(45000);
              }}
            >
              {t.buyResetFilters}
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredItems.map((item) => (
            <Card key={item.id} className="overflow-hidden flex flex-col hover:shadow-[var(--shadow-draft)] transition-all">
              <div className="relative h-48 bg-sand">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.imageUrl} alt={item.title} className="h-full w-full object-cover" />
                <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                  <MaterialPill materialClass={item.materialClass} compact />
                  <Badge tone={item.sourceType === "direct_reuse" ? "moss" : "slate"}>
                    {item.sourceType === "direct_reuse" ? t.buyDirectReuse : t.buyRecycledProd}
                  </Badge>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="text-xs font-medium text-stone">{item.sellerName}</div>
                  <h3 className="text-lg font-bold text-basalt leading-snug">{item.title}</h3>
                  <p className="text-xs text-mortar leading-relaxed">{item.specNote}</p>
                  <div className="flex items-center gap-1.5 text-xs text-stone pt-1">
                    <MapPin className="h-3.5 w-3.5 text-terracotta shrink-0" />
                    <span>{item.locationLabel} · Grade {item.qualityGrade}</span>
                  </div>
                </div>

                <div className="space-y-3 pt-3 border-t border-rule">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-xl font-extrabold text-moss">
                        {formatINR(item.pricePerTonneInr)}
                      </span>
                      <span className="text-xs text-stone">{t.perTonne}</span>
                    </div>
                    <span className="text-xs font-semibold text-basalt">
                      {item.availableTonnes} tonnes {t.buyAvailable.toLowerCase()}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => openPassport(item.passportId)}>
                      <FileCheck2 className="h-3.5 w-3.5" />
                      Passport
                    </Button>
                    <Button
                      variant="moss"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleRequestMaterial(item)}
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      {t.buyRequestMaterial}
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Purchase Requests & Receipt Tracking */}
      <div className="space-y-4 pt-2">
        <SectionHeading title={t.buyMyOrders} />
        <div className="space-y-3">
          {orders.map((ord) => (
            <Card key={ord.id} className="p-4 sm:p-5 space-y-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-basalt">{ord.id}</span>
                    <MaterialPill materialClass={ord.materialClass} compact />
                    <Badge tone={ord.receiptConfirmed ? "moss" : "ochre"}>
                      <Truck className="h-3 w-3" />
                      {ord.deliveryStatus.replace("_", " ")}
                    </Badge>
                  </div>
                  <div className="font-bold text-basalt">{ord.title}</div>
                  <div className="text-xs text-stone">
                    {ord.sellerName} · {ord.destinationSite} · {ord.orderedAt}
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <div className="text-right">
                    <div className="text-base font-bold text-moss">
                      {formatINR(ord.quantityTonnes * ord.pricePerTonneInr)}
                    </div>
                    <div className="text-xs text-stone">
                      {ord.quantityTonnes} t × {formatINR(ord.pricePerTonneInr)}
                    </div>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => openPassport(ord.passportId)}>
                    <FileCheck2 className="h-3.5 w-3.5" />
                    Passport
                  </Button>
                </div>
              </div>

              {!ord.receiptConfirmed ? (
                <div className="flex flex-col sm:flex-row gap-2 pt-3 border-t border-rule">
                  <Input
                    placeholder="Where was this material used?"
                    value={useNotes[ord.id] ?? ""}
                    onChange={(e) =>
                      setUseNotes((prev) => ({ ...prev, [ord.id]: e.target.value }))
                    }
                  />
                  <Button variant="moss" size="sm" onClick={() => handleConfirmUse(ord)}>
                    <PackageCheck className="h-4 w-4" />
                    {t.buyConfirmUse}
                  </Button>
                </div>
              ) : (
                <div className="rounded-xl bg-moss-soft/80 px-4 py-2.5 text-xs font-medium text-moss flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{t.buyVerifiedUse}: {ord.useNote}</span>
                </div>
              )}
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
