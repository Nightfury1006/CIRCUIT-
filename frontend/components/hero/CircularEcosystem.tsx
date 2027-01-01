"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowUpRight,
  Building2,
  Cpu,
  HardHat,
  PackageCheck,
  Recycle,
  X,
} from "lucide-react";
import { getRoleDashboardPath, useAuth } from "@/components/layout/Providers";
import { useLanguage } from "@/components/layout/LanguageProvider";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types";

interface EcoNode {
  id: string;
  labelKey: "ecoSite" | "ecoAi" | "directReuse" | "ecoRecycler" | "ecoBuyer";
  stage: string;
  metric: string;
  xPct: number;
  yPct: number;
  role: UserRole;
  description: string;
  materials: string[];
  accent: "emerald" | "lime" | "mint";
  icon: React.ComponentType<{ className?: string }>;
}

const ECO_NODES: EcoNode[] = [
  {
    id: "site",
    labelKey: "ecoSite",
    stage: "01 · Waste Source",
    metric: "19.25 t active",
    xPct: 14,
    yPct: 50,
    role: "construction_site",
    description:
      "Construction and demolition sites upload photos, pile dimensions, and material condition to start AI assessment.",
    materials: ["Concrete", "Bricks", "Steel", "Wood", "Mixed"],
    accent: "emerald",
    icon: HardHat,
  },
  {
    id: "ai",
    labelKey: "ecoAi",
    stage: "02 · Identify & Sort",
    metric: "91.4% accuracy",
    xPct: 33,
    yPct: 30,
    role: "construction_site",
    description:
      "AI segmentation classifies concrete, brick, steel, wood, and plastic while computing calibrated weight ranges.",
    materials: ["Concrete 42%", "Wood 25%", "Brick 20%", "Steel 13%"],
    accent: "mint",
    icon: Cpu,
  },
  {
    id: "reuse",
    labelKey: "directReuse",
    stage: "Direct Route",
    metric: "Site → Buyer",
    xPct: 54,
    yPct: 24,
    role: "project_owner",
    description:
      "Clean, undamaged bricks, timber beams, and steel rebar bypass crushing and move directly to nearby building projects.",
    materials: ["Whole Bricks", "Timber Beams", "Steel Rebar"],
    accent: "lime",
    icon: PackageCheck,
  },
  {
    id: "recycler",
    labelKey: "ecoRecycler",
    stage: "03 · Process & Grade",
    metric: "9.4 t RCA yield",
    xPct: 60,
    yPct: 62,
    role: "recycler",
    description:
      "Recycling facilities weigh incoming lots, crush concrete rubble into certified aggregate (RCA), and list outputs for buyers.",
    materials: ["Concrete → RCA", "Plastic Regrind", "Mixed Aggregate"],
    accent: "emerald",
    icon: Recycle,
  },
  {
    id: "buyer",
    labelKey: "ecoBuyer",
    stage: "04 · Circular Build",
    metric: "29.4 t CO₂e saved",
    xPct: 86,
    yPct: 43,
    role: "project_owner",
    description:
      "Buyers purchase verified secondary materials with full Material Passport origin history and quality grades.",
    materials: ["RCA 20mm", "Recovered Bricks", "Reclaimed Wood"],
    accent: "lime",
    icon: Building2,
  },
];

const MATERIAL_CHIPS = [
  { name: "Concrete", color: "#2A7D68" },
  { name: "Bricks", color: "#E8A66A" },
  { name: "Steel", color: "#6D8FE8" },
  { name: "Wood", color: "#E8C95B" },
  { name: "Plastic", color: "#C897B4" },
  { name: "Mixed Debris", color: "#96ABA5" },
];

export function CircularEcosystem() {
  const router = useRouter();
  const { isAuthenticated, role } = useAuth();
  const { t } = useLanguage();
  const stageRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState<string | null>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 70, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 70, damping: 20 });
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-4, 4]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [3, -3]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const activeNode = ECO_NODES.find((n) => n.id === activeId) ?? null;

  const handleNodeAction = () => {
    if (isAuthenticated) {
      router.push(getRoleDashboardPath(role));
    } else {
      router.push("/login");
    }
  };

  return (
    <div
      ref={stageRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full mx-auto max-w-[1220px] select-none"
      style={{ perspective: "1400px" }}
    >
      <div className="pointer-events-none absolute inset-x-10 -top-6 h-36 rounded-full bg-mint/15 blur-3xl" />

      <motion.div
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="relative overflow-hidden rounded-2xl border border-rule-strong bg-gradient-to-b from-[#183C3A] via-[#132E2C] to-[#102522] shadow-[var(--shadow-float)] aspect-[16/9] min-h-[320px] sm:min-h-[410px] lg:min-h-[470px]"
      >
        <div
          className="absolute inset-0 opacity-65"
          style={{
            background:
              "radial-gradient(ellipse 72% 55% at 50% 56%, rgba(125,214,178,0.2) 0%, rgba(24,60,58,0.38) 40%, rgba(16,37,34,0.92) 84%)",
          }}
        />
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(125,214,178,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(125,214,178,0.16) 1px, transparent 1px)",
            backgroundSize: "52px 52px",
            transform: "perspective(600px) rotateX(48deg) scale(1.45) translateY(14%)",
            transformOrigin: "center bottom",
          }}
        />

        <svg
          viewBox="0 0 1200 640"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full"
          aria-label="Interactive animated C&D waste management ecosystem"
        >
          <defs>
            <linearGradient id="islandTop" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#29433F" />
              <stop offset="60%" stopColor="#183C3A" />
              <stop offset="100%" stopColor="#102522" />
            </linearGradient>
            <linearGradient id="islandTopAlt" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#244B48" />
              <stop offset="100%" stopColor="#142C2B" />
            </linearGradient>
            <linearGradient id="islandRim" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#21403D" />
              <stop offset="100%" stopColor="#0B1917" />
            </linearGradient>
            <linearGradient id="recyclePathGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#7DD6B2" />
              <stop offset="50%" stopColor="#6D8FE8" />
              <stop offset="100%" stopColor="#E8C95B" />
            </linearGradient>
            <linearGradient id="reusePathGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#7DD6B2" />
              <stop offset="100%" stopColor="#E8C95B" />
            </linearGradient>
            <filter id="softGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="dotGlow" x="-100%" y="-100%" width="300%" height="300%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <path
              id="path-recycle"
              d="M 168 380 C 245 350, 290 250, 396 254 C 500 258, 560 448, 720 452 C 855 456, 915 340, 1032 332"
            />
            <path
              id="path-reuse"
              d="M 396 254 C 485 185, 575 182, 650 198 C 770 222, 910 265, 1032 332"
            />
          </defs>

          <ellipse cx="600" cy="365" rx="545" ry="205" fill="none" stroke="#7DD6B2" strokeOpacity="0.1" strokeWidth="1.2" strokeDasharray="6 10" />
          <ellipse cx="600" cy="370" rx="430" ry="155" fill="none" stroke="#6D8FE8" strokeOpacity="0.12" strokeWidth="1" />

          {/* ISLAND 1 — Construction Site */}
          <g>
            <path d="M 65 405 C 62 355, 118 318, 198 320 C 266 322, 296 368, 286 414 C 276 458, 200 478, 128 468 C 82 462, 68 438, 65 405 Z" fill="url(#islandRim)" />
            <path d="M 66 385 C 64 338, 120 302, 198 304 C 265 306, 294 350, 284 394 C 274 438, 198 456, 128 446 C 84 440, 68 416, 66 385 Z" fill="url(#islandTop)" stroke="#7DD6B2" strokeOpacity="0.4" strokeWidth="1.4" />
            <polygon points="118,392 146,356 178,392" fill="#7DD6B2" fillOpacity="0.5" />
            <polygon points="160,398 184,368 208,398" fill="#E8A66A" fillOpacity="0.75" />
            <rect x="196" y="382" width="38" height="10" rx="2" fill="#E8C95B" fillOpacity="0.78" transform="rotate(-8 215 387)" />
            <rect x="198" y="394" width="34" height="6" rx="1" fill="#6D8FE8" fillOpacity="0.75" transform="rotate(6 215 397)" />
            <line x1="126" y1="382" x2="126" y2="306" stroke="#D9C8A7" strokeOpacity="0.75" strokeWidth="2.5" />
            <line x1="112" y1="312" x2="178" y2="300" stroke="#D9C8A7" strokeOpacity="0.75" strokeWidth="2.5" />
          </g>

          {/* ISLAND 2 — AI Identification & Sorting */}
          <g>
            <path d="M 304 290 C 300 245, 344 216, 404 216 C 464 216, 496 248, 492 292 C 488 330, 444 348, 392 346 C 338 344, 308 322, 304 290 Z" fill="url(#islandRim)" />
            <path d="M 305 272 C 302 228, 346 200, 404 200 C 462 200, 494 232, 490 274 C 486 312, 442 328, 392 326 C 340 324, 308 302, 305 272 Z" fill="url(#islandTopAlt)" stroke="#7DD6B2" strokeOpacity="0.5" strokeWidth="1.4" />
            <ellipse cx="396" cy="258" rx="46" ry="22" fill="#7DD6B2" fillOpacity="0.16" stroke="#7DD6B2" strokeWidth="1.2" strokeDasharray="5 5" />
            <ellipse cx="396" cy="258" rx="22" ry="11" fill="#6D8FE8" fillOpacity="0.28" stroke="#E8C95B" strokeWidth="1.2" />
            <rect x="355" y="256" width="14" height="14" rx="2" fill="#7DD6B2" />
            <rect x="374" y="262" width="14" height="14" rx="2" fill="#E8A66A" />
            <rect x="412" y="252" width="14" height="14" rx="2" fill="#6D8FE8" />
            <rect x="428" y="262" width="14" height="14" rx="2" fill="#E8C95B" />
          </g>

          {/* ISLAND 3 — Direct Reuse */}
          <g>
            <path d="M 564 232 C 562 198, 602 174, 654 174 C 706 174, 738 202, 734 234 C 730 264, 692 278, 646 276 C 598 274, 566 258, 564 232 Z" fill="url(#islandRim)" />
            <path d="M 565 216 C 563 182, 603 158, 654 158 C 705 158, 736 186, 732 218 C 728 246, 690 260, 646 258 C 599 256, 567 240, 565 216 Z" fill="url(#islandTop)" stroke="#E8C95B" strokeOpacity="0.55" strokeWidth="1.4" />
            <rect x="614" y="198" width="24" height="16" rx="2" fill="#E8A66A" fillOpacity="0.85" />
            <rect x="644" y="192" width="28" height="10" rx="2" fill="#E8C95B" fillOpacity="0.85" />
            <rect x="646" y="206" width="26" height="8" rx="2" fill="#6D8FE8" fillOpacity="0.85" />
          </g>

          {/* ISLAND 4 — Recycling Facility */}
          <g>
            <path d="M 588 482 C 584 426, 642 386, 730 386 C 814 386, 858 430, 850 482 C 842 532, 774 552, 694 548 C 626 544, 592 518, 588 482 Z" fill="url(#islandRim)" />
            <path d="M 589 462 C 585 408, 644 368, 730 368 C 812 368, 856 410, 848 462 C 840 510, 772 530, 694 526 C 628 522, 593 496, 589 462 Z" fill="url(#islandTopAlt)" stroke="#7DD6B2" strokeOpacity="0.5" strokeWidth="1.5" />
            <rect x="652" y="424" width="60" height="36" rx="4" fill="#183C3A" stroke="#7DD6B2" strokeOpacity="0.7" strokeWidth="1.2" />
            <rect x="720" y="414" width="44" height="46" rx="4" fill="#29433F" stroke="#E8C95B" strokeOpacity="0.8" strokeWidth="1.2" />
            <line x1="680" y1="442" x2="722" y2="442" stroke="#E8C95B" strokeWidth="2.5" strokeDasharray="3 3" />
            <polygon points="774,468 802,434 830,468" fill="#7DD6B2" fillOpacity="0.55" />
          </g>

          {/* ISLAND 5 — Buyer Site */}
          <g>
            <path d="M 920 378 C 918 328, 968 292, 1038 292 C 1106 292, 1142 330, 1136 380 C 1130 426, 1076 446, 1010 442 C 950 438, 922 414, 920 378 Z" fill="url(#islandRim)" />
            <path d="M 921 358 C 919 310, 969 274, 1038 274 C 1104 274, 1140 312, 1134 360 C 1128 406, 1074 424, 1010 420 C 952 416, 923 392, 921 358 Z" fill="url(#islandTop)" stroke="#E8C95B" strokeOpacity="0.55" strokeWidth="1.5" />
            <rect x="996" y="302" width="32" height="58" rx="3" fill="#29433F" stroke="#7DD6B2" strokeOpacity="0.8" strokeWidth="1.2" />
            <rect x="1034" y="286" width="36" height="74" rx="3" fill="#1C292D" stroke="#E8C95B" strokeOpacity="0.85" strokeWidth="1.2" />
            <rect x="1074" y="316" width="24" height="44" rx="3" fill="#183C3A" stroke="#6D8FE8" strokeOpacity="0.7" strokeWidth="1.2" />
          </g>

          {/* GLOWING PATHWAYS */}
          <use href="#path-recycle" fill="none" stroke="url(#recyclePathGrad)" strokeWidth="12" strokeOpacity="0.2" filter="url(#softGlow)" />
          <use href="#path-recycle" fill="none" stroke="url(#recyclePathGrad)" strokeWidth="3.5" strokeLinecap="round" />
          <use href="#path-recycle" fill="none" stroke="#F2F0E9" strokeWidth="1.5" strokeDasharray="10 14" strokeOpacity="0.7" className="animate-dash-flow" />

          <use href="#path-reuse" fill="none" stroke="url(#reusePathGrad)" strokeWidth="9" strokeOpacity="0.18" filter="url(#softGlow)" />
          <use href="#path-reuse" fill="none" stroke="url(#reusePathGrad)" strokeWidth="2.6" strokeDasharray="8 6" strokeLinecap="round" />

          {[0, 2.2, 4.4].map((begin) => (
            <circle key={`rc-${begin}`} r="5.5" fill="#E8C95B" filter="url(#dotGlow)">
              <animateMotion dur="6.6s" begin={`${begin}s`} repeatCount="indefinite">
                <mpath href="#path-recycle" />
              </animateMotion>
            </circle>
          ))}

          {[0.6, 3.1].map((begin) => (
            <circle key={`ru-${begin}`} r="4.5" fill="#7DD6B2" filter="url(#dotGlow)">
              <animateMotion dur="5s" begin={`${begin}s`} repeatCount="indefinite">
                <mpath href="#path-reuse" />
              </animateMotion>
            </circle>
          ))}

          {[
            [168, 380, "#7DD6B2"],
            [396, 254, "#6D8FE8"],
            [650, 198, "#E8C95B"],
            [720, 452, "#7DD6B2"],
            [1032, 332, "#E8C95B"],
          ].map(([cx, cy, color], i) => (
            <g key={i}>
              <circle cx={cx} cy={cy} r="6.5" fill={color as string} filter="url(#dotGlow)" />
              <circle cx={cx} cy={cy} r="14" fill="none" stroke={color as string} strokeOpacity="0.55" strokeWidth="1.5">
                <animate attributeName="r" values="9;24;9" dur="2.8s" begin={`${i * 0.45}s`} repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.7;0;0.7" dur="2.8s" begin={`${i * 0.45}s`} repeatCount="indefinite" />
              </circle>
            </g>
          ))}
        </svg>

        {/* FLOATING GLASS LOCATION LABELS */}
        {ECO_NODES.map((node, idx) => {
          const Icon = node.icon;
          const isSelected = activeId === node.id;
          return (
            <motion.button
              key={node.id}
              type="button"
              onClick={() => setActiveId(isSelected ? null : node.id)}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * idx, duration: 0.45 }}
              style={{ left: `${node.xPct}%`, top: `${node.yPct}%` }}
              className={cn(
                "absolute z-20 -translate-x-1/2 -translate-y-1/2 group flex items-center gap-2 rounded-xl border px-2.5 py-1.5 sm:px-3 sm:py-2 text-left transition-all cursor-pointer backdrop-blur-md",
                isSelected
                  ? "border-[#E8C95B] bg-[#102522]/95 shadow-[0_0_24px_rgba(232,201,91,0.3)] scale-105"
                  : "border-[#7DD6B2]/35 bg-[#102522]/82 hover:border-[#7DD6B2] hover:bg-[#102522]/95"
              )}
            >
              <div className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-lg bg-[#183C3A] border border-[#7DD6B2]/40 text-[#7DD6B2]">
                <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </div>
              <div className="hidden sm:block leading-tight pr-1">
                <div className="text-[11.5px] font-semibold text-[#E8ECE8] whitespace-nowrap">
                  {t[node.labelKey]}
                </div>
                <div className="text-[10px] text-[#7DD6B2] mt-0.5 whitespace-nowrap">
                  {node.metric}
                </div>
              </div>
            </motion.button>
          );
        })}

        {/* Top-left live status badge */}
        <div className="absolute top-3.5 left-4 z-10 inline-flex items-center gap-2 rounded-full border border-[#7DD6B2]/30 bg-[#102522]/75 px-3 py-1 backdrop-blur-md text-[11px] font-medium text-[#7DD6B2]">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full rounded-full bg-[#7DD6B2] opacity-75 animate-ping" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#E8C95B]" />
          </span>
          {t.liveNetwork}
        </div>

        {/* Bottom Legend */}
        <div className="absolute bottom-3 left-4 right-4 z-10 hidden md:flex items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 rounded-full border border-white/12 bg-[#102522]/75 px-3 py-1.5 backdrop-blur-md">
            {MATERIAL_CHIPS.map((m) => (
              <span key={m.name} className="inline-flex items-center gap-1.5 px-1.5 text-[11px] text-[#E8ECE8]">
                <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: m.color }} />
                {m.name}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-3 rounded-full border border-white/12 bg-[#102522]/75 px-3 py-1.5 backdrop-blur-md text-[11px] text-[#C3CFCB]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 bg-gradient-to-r from-[#7DD6B2] to-[#E8C95B]" />
              {t.recyclingRoute}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 border-t border-dashed border-[#E8C95B]" />
              {t.directReuse}
            </span>
          </div>
        </div>

        {/* Interactive Node Detail Drawer */}
        <AnimatePresence>
          {activeNode && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.22 }}
              className="absolute bottom-4 left-4 right-4 md:left-auto md:right-4 md:bottom-14 md:w-[330px] z-30 rounded-2xl border border-[#7DD6B2]/40 bg-[#102522]/95 p-4 text-[#E8ECE8] backdrop-blur-xl shadow-2xl"
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <div className="text-[11px] font-semibold text-[#E8C95B]">
                    {activeNode.stage}
                  </div>
                  <div className="text-lg font-bold leading-tight mt-0.5">
                    {t[activeNode.labelKey]}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveId(null)}
                  className="rounded-lg p-1 text-[#C3CFCB] hover:text-white hover:bg-white/10 cursor-pointer"
                  aria-label="Close detail"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="text-xs text-[#C3CFCB] leading-relaxed mb-3">
                {activeNode.description}
              </p>
              <div className="flex flex-wrap gap-1.5 mb-3">
                {activeNode.materials.map((mat) => (
                  <span
                    key={mat}
                    className="rounded-full border border-[#7DD6B2]/35 bg-[#183C3A] px-2.5 py-0.5 text-[11px] text-[#7DD6B2]"
                  >
                    {mat}
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={handleNodeAction}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#7DD6B2] hover:bg-[#96E0C2] px-3 py-2 text-xs font-bold text-[#102522] transition-colors cursor-pointer"
              >
                {isAuthenticated ? t.exploreCta : t.signIn}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
