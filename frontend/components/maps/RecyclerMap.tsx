"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import type { ProjectRequirement, RecyclerProfile } from "@/types";
import { MATERIAL_CATALOG } from "@/lib/calculations";

interface RecyclerMapProps {
  recyclers: RecyclerProfile[];
  projects: ProjectRequirement[];
  radiusKm: number;
  selectedId: string | null;
  onSelectRecycler: (id: string) => void;
}

const SITE_A_CENTER: [number, number] = [12.9716, 77.5946];

/**
 * Interactive Leaflet Geospatial Intelligence Map
 * Uses light CartoDB Positron tiles harmonized with CIRCUIT's warm travertine theme.
 */
export function RecyclerMap({
  recyclers,
  projects,
  radiusKm,
  selectedId,
  onSelectRecycler,
}: RecyclerMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: SITE_A_CENTER,
      zoom: 11,
      scrollWheelZoom: true,
    });

    // Real OpenStreetMap street tiles softened via CSS filter to harmonize with warm travertine theme (no API key required)
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
      className: "circuit-osm-tiles",
    }).addTo(map);

    mapRef.current = map;
    layerRef.current = L.layerGroup().addTo(map);

    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerRef.current;
    if (!map || !group) return;

    group.clearLayers();

    // PostGIS delivery radius ring
    L.circle(SITE_A_CENTER, {
      radius: radiusKm * 1000,
      color: "#285643",
      weight: 2,
      dashArray: "6 6",
      fillColor: "#285643",
      fillOpacity: 0.08,
    }).addTo(group);

    // Origin Construction Site A pin
    const siteIcon = L.divIcon({
      className: "circuit-map-pin",
      html: `<div style="display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:3px;background:#C25229;border:2px solid #FAF8F4;box-shadow:0 4px 12px rgba(20,22,20,0.35);color:#FAF8F4;font-family:monospace;font-size:11px;font-weight:700;">S</div>`,
      iconSize: [30, 30],
      iconAnchor: [15, 15],
    });

    L.marker(SITE_A_CENTER, { icon: siteIcon })
      .bindPopup(
        `<div style="min-width:170px">
          <div style="font-family:monospace;font-size:9px;text-transform:uppercase;color:var(--c-stone);">Origin Construction Site</div>
          <div style="font-weight:700;font-size:13px;color:var(--c-basalt);margin:2px 0;">Site A — Harbourview</div>
          <div style="font-size:11px;color:var(--c-mortar);">19.25 t assessed C&amp;D ready</div>
        </div>`
      )
      .addTo(group);

    // Recycler facility pins
    recyclers.forEach((rec) => {
      const isSelected = selectedId === rec.id;
      const icon = L.divIcon({
        className: "circuit-map-pin",
        html: `<div style="display:flex;align-items:center;justify-content:center;width:${isSelected ? 34 : 26}px;height:${isSelected ? 34 : 26}px;border-radius:8px;background:${isSelected ? "#1E1D1A" : "#285643"};border:2px solid #FCFBF8;box-shadow:0 4px 14px rgba(30,29,26,0.28);color:#FCFBF8;font-family:monospace;font-size:10px;font-weight:700;transition:all 0.2s;">R</div>`,
        iconSize: [isSelected ? 34 : 26, isSelected ? 34 : 26],
        iconAnchor: [isSelected ? 17 : 13, isSelected ? 17 : 13],
      });

      const marker = L.marker([rec.lat, rec.lng], { icon }).bindPopup(
        `<div style="min-width:190px">
          <div style="font-family:monospace;font-size:9px;text-transform:uppercase;color:var(--c-moss);">Certified Recycler · ${rec.distanceKm.toFixed(1)} km</div>
          <div style="font-weight:700;font-size:13px;color:var(--c-basalt);margin:2px 0;">${rec.name}</div>
          <div style="font-size:11px;color:var(--c-mortar);">Accepts: ${rec.acceptedMaterials.map((m) => MATERIAL_CATALOG[m].shortLabel).join(", ")}</div>
          <div style="font-family:monospace;font-size:10px;color:var(--c-stone);margin-top:4px;">Capacity: ${rec.availableCapacityTonnes} t free · $${rec.gateFeePerTonneUsd}/t</div>
        </div>`
      );
      marker.on("click", () => onSelectRecycler(rec.id));
      marker.addTo(group);

      // Subtle dashed haul line to selected recycler
      if (isSelected) {
        L.polyline([SITE_A_CENTER, [rec.lat, rec.lng]], {
          color: "#C44A2D",
          weight: 2,
          dashArray: "5 5",
        }).addTo(group);
      }
    });

    // Active demand project pins
    projects.forEach((proj) => {
      if (proj.distanceKm > radiusKm) return;
      const icon = L.divIcon({
        className: "circuit-map-pin",
        html: `<div style="display:flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:9999px;background:#C78926;border:2px solid #FCFBF8;box-shadow:0 3px 10px rgba(30,29,26,0.25);color:#FCFBF8;font-family:monospace;font-size:10px;font-weight:700;">P</div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });

      L.marker([proj.lat, proj.lng], { icon })
        .bindPopup(
          `<div style="min-width:180px">
            <div style="font-family:monospace;font-size:9px;text-transform:uppercase;color:var(--c-ochre-text);">Buyer Demand Site · ${proj.distanceKm.toFixed(1)} km</div>
            <div style="font-weight:700;font-size:13px;color:var(--c-basalt);margin:2px 0;">${proj.name}</div>
            <div style="font-size:11px;color:var(--c-mortar);">Needs ${proj.neededTonnes} t ${MATERIAL_CATALOG[proj.materialClass].shortLabel}</div>
          </div>`
        )
        .addTo(group);
    });
  }, [recyclers, projects, radiusKm, selectedId, onSelectRecycler]);

  return (
    <div
      ref={containerRef}
      className="h-[460px] lg:h-[540px] w-full rounded-[3px] overflow-hidden border border-rule-strong"
    />
  );
}
