"use client";

import React from "react";
import { CheckCircle2, ChevronRight } from "lucide-react";
import { useRequests, useUpdateRequestStage } from "@/hooks/useCircuitApi";
import { Badge, Button, Card, MaterialPill } from "@/components/ui/primitives";
import { Eyebrow } from "@/components/motion/MotionPrimitives";
import { formatDate } from "@/lib/utils";
import type { TransactionStage } from "@/types";

const STAGES: TransactionStage[] = [
  "requested",
  "accepted",
  "in_transit",
  "delivered",
  "verified",
];

export default function RequestsPage() {
  const { data: requests = [] } = useRequests();
  const updateStage = useUpdateRequestStage();

  const handleAdvance = (id: string, current: TransactionStage) => {
    const idx = STAGES.indexOf(current);
    if (idx < 0 || idx >= STAGES.length - 1) return;
    const next = STAGES[idx + 1];
    updateStage.mutate({
      id,
      stage: next,
      note: `Status transitioned to ${next.replace("_", " ")} via API PATCH.`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-rule space-y-2">
        <Eyebrow index="08">Transactions &amp; Reuse Tracking</Eyebrow>
        <h1 className="font-serif text-3xl sm:text-4xl tracking-[-0.025em] text-basalt">
          Requests, Offers &amp; Status History
        </h1>
        <p className="text-sm text-mortar max-w-2xl">
          Every exchange preserves a chronological audit trail from initial
          material request through weighbridge verification.
        </p>
      </div>

      <div className="space-y-5">
        {requests.map((req) => {
          const currentIdx = STAGES.indexOf(req.stage);
          const isFinal = req.stage === "verified";
          return (
            <Card key={req.id} className="p-5 sm:p-6 space-y-5">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[10.5px] text-pebble">
                      #{req.id}
                    </span>
                    <MaterialPill materialClass={req.materialClass} compact />
                    <Badge tone={isFinal ? "moss" : req.stage === "requested" ? "ochre" : "slate"}>
                      {req.stage.replace("_", " ")}
                    </Badge>
                  </div>
                  <h2 className="font-serif text-xl text-basalt">
                    {req.listingTitle}
                  </h2>
                  <div className="text-xs text-mortar">
                    <strong>{req.requesterName}</strong> ← {req.supplierSite}
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <div className="text-right font-mono">
                    <div className="text-lg font-semibold text-basalt">
                      {req.requestedTonnes} t · ${req.offeredPricePerTonne}/t
                    </div>
                    <div className="text-[10.5px] text-stone">{req.pickupWindow}</div>
                  </div>
                  {!isFinal && (
                    <Button
                      variant="moss"
                      size="sm"
                      disabled={updateStage.isPending}
                      onClick={() => handleAdvance(req.id, req.stage)}
                    >
                      Advance
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              </div>

              {/* 5-step progress track */}
              <div className="grid grid-cols-5 gap-2">
                {STAGES.map((stage, i) => {
                  const done = i <= currentIdx;
                  return (
                    <div key={stage} className="space-y-1.5">
                      <div
                        className={`h-1.5 rounded-full transition-colors ${
                          done ? "bg-moss" : "bg-sand"
                        }`}
                      />
                      <div
                        className={`font-mono text-[9.5px] uppercase tracking-[0.06em] truncate ${
                          done ? "text-moss font-medium" : "text-pebble"
                        }`}
                      >
                        {stage.replace("_", " ")}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Audit History */}
              <div className="rounded-lg bg-paper border border-rule p-3.5 space-y-2">
                <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-stone">
                  Transaction Status History
                </div>
                {req.statusHistory.map((h, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs">
                    <CheckCircle2 className="h-3.5 w-3.5 text-moss shrink-0 mt-0.5" />
                    <span className="font-mono text-[10.5px] text-basalt uppercase w-20 shrink-0">
                      {h.stage.replace("_", " ")}
                    </span>
                    <span className="text-mortar flex-1">{h.note}</span>
                    <span className="font-mono text-[10px] text-pebble shrink-0">
                      {formatDate(h.at)}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
