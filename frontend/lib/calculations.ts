import type {
  CalibrationMethod,
  HardFilterStatus,
  MatchCandidate,
  MatchingWeights,
  MaterialClass,
  MaterialMeta,
  PileGeometryShape,
  QuantificationInput,
  QuantificationResult,
} from "@/types";

export const MATERIAL_CATALOG: Record<MaterialClass, MaterialMeta> = {
  concrete: {
    id: "concrete",
    label: "Crushed Concrete",
    shortLabel: "Concrete",
    color: "#285643", // Salvage Moss
    softBg: "#E1ECE6",
    border: "#8EB3A2",
    bulkDensityKgM3: 1550,
    densityRange: [1350, 1750],
    emissionFactorKgCo2ePerT: 118,
    emissionBasis: "Avoided virgin aggregate extraction & crushing vs. landfill haulage (ICE v3.0 / EPA WARM adapted)",
    recyclingSuitability: "High — structural sub-base & recycled concrete aggregate (RCA)",
    processingNote: "Jaw crush + ferrous rebar magnetic separation",
  },
  brick: {
    id: "brick",
    label: "Terracotta Brick",
    shortLabel: "Brick",
    color: "#C44A2D", // Kiln Terracotta
    softBg: "#F7E5DF",
    border: "#E2A293",
    bulkDensityKgM3: 1320,
    densityRange: [1150, 1500],
    emissionFactorKgCo2ePerT: 164,
    emissionBasis: "Avoided kiln-fired clay brick displacement (conservative partial reuse factor)",
    recyclingSuitability: "High — lime mortar reuse, gabion fill & sports surface fines",
    processingNote: "Manual mortar de-nailing or crushing to masonry sand",
  },
  wood: {
    id: "wood",
    label: "Timber & Lumber",
    shortLabel: "Timber",
    color: "#C78926", // Raw Ochre
    softBg: "#F8EED8",
    border: "#E2C083",
    bulkDensityKgM3: 540,
    densityRange: [410, 680],
    emissionFactorKgCo2ePerT: 392,
    emissionBasis: "Avoided landfill methane + virgin softwood substitution (treated timber excluded)",
    recyclingSuitability: "Medium-High — direct structural millwork, OSB feedstock",
    processingNote: "De-nailing, moisture check & visual grade sorting",
  },
  metal: {
    id: "metal",
    label: "Structural Steel & Rebar",
    shortLabel: "Metal",
    color: "#355E6B", // Architectural Slate Teal
    softBg: "#E1ECEF",
    border: "#8CB0BA",
    bulkDensityKgM3: 2450,
    densityRange: [1950, 3100],
    emissionFactorKgCo2ePerT: 1420,
    emissionBasis: "EAF secondary steel production vs. primary BOF blast furnace steel",
    recyclingSuitability: "Very High — closed-loop remelt or direct beam salvage",
    processingNote: "Shear sizing & alloy separation",
  },
  plastic: {
    id: "plastic",
    label: "PVC & Hard Plastics",
    shortLabel: "Plastic",
    color: "#7D5363", // Mineral Plum
    softBg: "#F0E6EA",
    border: "#C3A3AF",
    bulkDensityKgM3: 420,
    densityRange: [300, 560],
    emissionFactorKgCo2ePerT: 860,
    emissionBasis: "Mechanical regrind displacing virgin PVC/HDPE resin",
    recyclingSuitability: "Medium — pipe regrind, drainage matting, conduit",
    processingNote: "Polymer ID wash, flake shred & extrusion",
  },
  gypsum: {
    id: "gypsum",
    label: "Gypsum Drywall",
    shortLabel: "Gypsum",
    color: "#8B6448", // Raw Clay
    softBg: "#EFE6DF",
    border: "#C5A894",
    bulkDensityKgM3: 780,
    densityRange: [650, 920],
    emissionFactorKgCo2ePerT: 92,
    emissionBasis: "Avoided landfill H₂S emissions + virgin gypsum quarry offset",
    recyclingSuitability: "Medium — closed-loop wallboard core or soil amendment",
    processingNote: "Paper liner peel + dry hammer mill",
  },
  glass: {
    id: "glass",
    label: "Architectural Glass",
    shortLabel: "Glass",
    color: "#4F7E7A", // Verdigris Glass
    softBg: "#E2EFEE",
    border: "#92BCB8",
    bulkDensityKgM3: 1380,
    densityRange: [1200, 1600],
    emissionFactorKgCo2ePerT: 310,
    emissionBasis: "Cullet furnace energy reduction + silica sand savings",
    recyclingSuitability: "Medium — fiberglass insulation or terrazzo aggregate",
    processingNote: "Laminated film stripping & color sorting",
  },
  mixed_aggregate: {
    id: "mixed_aggregate",
    label: "Mixed Aggregate",
    shortLabel: "Aggregate",
    color: "#5C6054", // Lichen Mortar
    softBg: "#EAECE6",
    border: "#ABB0A3",
    bulkDensityKgM3: 1480,
    densityRange: [1280, 1680],
    emissionFactorKgCo2ePerT: 74,
    emissionBasis: "Road sub-base substitution vs. quarried gravel",
    recyclingSuitability: "Medium — graded fill, trench bedding & haul roads",
    processingNote: "Trommel screening & air density classifier",
  },
  unknown: {
    id: "unknown",
    label: "Low-Confidence / Review",
    shortLabel: "Unknown",
    color: "#6B655B", // Unclassified Stone
    softBg: "#ECE8E1",
    border: "#B7AFA3",
    bulkDensityKgM3: 1100,
    densityRange: [600, 1600],
    emissionFactorKgCo2ePerT: 0,
    emissionBasis: "Excluded from CO₂e claims until manually verified",
    recyclingSuitability: "Pending human inspection — not auto-forced to a class",
    processingNote: "Flagged by confidence threshold (< 0.55) for site review",
  },
};

export const MATERIAL_LIST: MaterialMeta[] = Object.values(MATERIAL_CATALOG);
export const PRIMARY_8_CLASSES: MaterialMeta[] = MATERIAL_LIST.filter(
  (m) => m.id !== "unknown"
);

/**
 * Shape correction factor k (from PDF page 3: V = L × W × H × k)
 */
export const SHAPE_FACTORS: Record<
  PileGeometryShape,
  { label: string; k: number; description: string; formulaHint: string }
> = {
  conical: {
    label: "Conical Mound",
    k: 0.262,
    description: "Circular/elliptical stockpile poured from conveyor",
    formulaHint: "π/12 ≈ 0.262",
  },
  frustum: {
    label: "Truncated Frustum",
    k: 0.42,
    description: "Flat-topped trapezoidal stockpile compacted on top",
    formulaHint: "k ≈ 0.420",
  },
  triangular_prism: {
    label: "Windrow / Wedge",
    k: 0.5,
    description: "Elongated windrow pushed against a retaining wall",
    formulaHint: "k = 0.500",
  },
  rectangular: {
    label: "Bunkered Bin / Box",
    k: 0.92,
    description: "Containerized skip or concrete bunker fill",
    formulaHint: "k ≈ 0.920",
  },
  irregular: {
    label: "Irregular Heap",
    k: 0.36,
    description: "Unconsolidated multi-material demolition rubble",
    formulaHint: "k ≈ 0.360",
  },
};

export const CALIBRATION_UNCERTAINTY: Record<
  CalibrationMethod,
  { label: string; shortLabel: string; uncertaintyPct: number; badge: string }
> = {
  multi_view: {
    label: "Multi-view Photogrammetry",
    shortLabel: "Multi-view",
    uncertaintyPct: 8,
    badge: "±8%",
  },
  lwh_measured: {
    label: "L × W × H Field Tape",
    shortLabel: "L×W×H Tape",
    uncertaintyPct: 12,
    badge: "±12%",
  },
  reference_marker: {
    label: "Checkerboard Marker",
    shortLabel: "Marker",
    uncertaintyPct: 15,
    badge: "±15%",
  },
  known_dimension: {
    label: "Single Known Dimension",
    shortLabel: "Known Dim.",
    uncertaintyPct: 21,
    badge: "±21%",
  },
};

/**
 * Reference-based material quantification pipeline (PDF page 3):
 * V = L × W × H × k
 * M = V × ρ  (converted kg → tonnes)
 */
export function calculateQuantification(
  input: QuantificationInput
): QuantificationResult {
  const shapeInfo = SHAPE_FACTORS[input.shape];
  const material = MATERIAL_CATALOG[input.materialClass];
  const calib = CALIBRATION_UNCERTAINTY[input.calibrationMethod];
  const coverage = input.pixelCoverageRatio ?? 1;

  const grossVolumeM3 =
    Math.max(0, input.lengthM) *
    Math.max(0, input.widthM) *
    Math.max(0, input.heightM) *
    shapeInfo.k;

  const volumeM3 = grossVolumeM3 * coverage;
  const massTonnes = (volumeM3 * material.bulkDensityKgM3) / 1000;
  const u = calib.uncertaintyPct / 100;

  return {
    volumeM3: Number(volumeM3.toFixed(2)),
    shapeFactorK: shapeInfo.k,
    bulkDensityKgM3: material.bulkDensityKgM3,
    massTonnes: Number(massTonnes.toFixed(2)),
    confidenceLowTonnes: Number((massTonnes * (1 - u)).toFixed(2)),
    confidenceHighTonnes: Number((massTonnes * (1 + u)).toFixed(2)),
    uncertaintyPct: calib.uncertaintyPct,
    formulaTrace: `V = ${input.lengthM.toFixed(1)} × ${input.widthM.toFixed(1)} × ${input.heightM.toFixed(1)} × ${shapeInfo.k} = ${grossVolumeM3.toFixed(1)} m³ → M = ${volumeM3.toFixed(1)} m³ × ${material.bulkDensityKgM3} kg/m³ = ${massTonnes.toFixed(2)} t`,
  };
}

export const DEFAULT_MATCH_WEIGHTS: MatchingWeights = {
  material: 0.35,
  quantity: 0.2,
  proximity: 0.2,
  quality: 0.15,
  processing: 0.1,
};

/**
 * Weighted circular reuse matching equation (PDF page 4):
 * S = 0.35M + 0.20Q + 0.20G + 0.15C + 0.10P
 */
export function computeWeightedScore(
  scores: MatchCandidate["scores"],
  weights: MatchingWeights
): number {
  const sumWeights =
    weights.material +
    weights.quantity +
    weights.proximity +
    weights.quality +
    weights.processing || 1;

  const raw =
    scores.material * weights.material +
    scores.quantity * weights.quantity +
    scores.proximity * weights.proximity +
    scores.quality * weights.quality +
    scores.processing * weights.processing;

  return Number((raw / sumWeights).toFixed(1));
}

export function normalizeWeights(weights: MatchingWeights): MatchingWeights {
  const sum =
    weights.material +
    weights.quantity +
    weights.proximity +
    weights.quality +
    weights.processing || 1;
  return {
    material: weights.material / sum,
    quantity: weights.quantity / sum,
    proximity: weights.proximity / sum,
    quality: weights.quality / sum,
    processing: weights.processing / sum,
  };
}

export function isFullyEligible(filters: HardFilterStatus): boolean {
  return (
    filters.materialAccepted &&
    filters.listingAvailable &&
    filters.qualityMet &&
    filters.quantityCompatible &&
    filters.processingSupported
  );
}
