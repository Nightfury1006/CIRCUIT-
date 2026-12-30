export type UserRole =
  | "construction_site"
  | "recycler"
  | "project_owner"
  | "admin";

/**
 * 8 canonical material classes + explicit unknown/low-confidence fallback
 * per CIRCUIT Training Approach step 3 & 6.
 */
export type MaterialClass =
  | "concrete"
  | "brick"
  | "wood"
  | "metal"
  | "plastic"
  | "gypsum"
  | "glass"
  | "mixed_aggregate"
  | "unknown";

export type PileGeometryShape =
  | "conical"
  | "frustum"
  | "triangular_prism"
  | "rectangular"
  | "irregular";

export type CalibrationMethod =
  | "reference_marker"
  | "known_dimension"
  | "lwh_measured"
  | "multi_view";

export type VerificationStatus =
  | "estimated"
  | "pending_review"
  | "verified";

export type TransactionStage =
  | "requested"
  | "accepted"
  | "in_transit"
  | "delivered"
  | "verified";

export interface MaterialMeta {
  id: MaterialClass;
  label: string;
  shortLabel: string;
  color: string;
  softBg: string;
  border: string;
  bulkDensityKgM3: number; // ρ — assumed bulk density
  densityRange: [number, number];
  emissionFactorKgCo2ePerT: number; // EF_{i, baseline difference}
  emissionBasis: string;
  recyclingSuitability: string;
  processingNote: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  organizationId: string;
  organizationName: string;
  avatarInitials: string;
}

export interface Organization {
  id: string;
  name: string;
  type: "construction" | "recycler" | "developer";
  city: string;
  verified: boolean;
}

export interface Site {
  id: string;
  organizationId: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  activeLots: number;
}

export interface MaterialDetection {
  id: string;
  analysisId: string;
  materialClass: MaterialClass;
  originalClass: MaterialClass;
  manuallyCorrected: boolean;
  confidence: number; // 0-1
  pixelAreaRatio: number; // 0-1
  bbox: [number, number, number, number]; // [x, y, w, h] normalized 0-100
  polygon: Array<[number, number]>; // SVG coordinates 0-100 viewBox
  estimatedVolumeM3: number;
  estimatedMassTonnes: number;
  contaminationRisk: "low" | "moderate" | "high";
  recommendation: string;
}

export interface AiAnalysis {
  id: string;
  uploadId: string;
  siteId: string;
  siteName: string;
  title: string;
  imageUrl: string;
  imageLabel: string;
  modelVersion: string; // e.g. yolov8l-seg-circuit-v2.1
  analyzedAt: string;
  inferenceMs: number;
  map50Score: number;
  calibrationMethod: CalibrationMethod;
  calibrationReference: string;
  pileShape: PileGeometryShape;
  dimensions: {
    lengthM: number;
    widthM: number;
    heightM: number;
  };
  confidenceLowTonnes: number;
  confidenceHighTonnes: number;
  totalVolumeM3: number;
  totalMassTonnes: number;
  detections: MaterialDetection[];
}

export interface WasteLot {
  id: string;
  analysisId: string;
  siteId: string;
  siteName: string;
  materialClass: MaterialClass;
  title: string;
  estimatedMassTonnes: number;
  verifiedMassTonnes: number | null;
  volumeM3: number;
  confidencePct: number;
  qualityGrade: "A" | "B" | "C";
  contaminationPct: number;
  modelVersion: string;
  analyzedAt: string;
  calibrationMethod: CalibrationMethod;
  provenanceNote: string;
  status: VerificationStatus;
  listed: boolean;
  distanceKm?: number;
}

export interface RecyclerProfile {
  id: string;
  name: string;
  address: string;
  city: string;
  lat: number;
  lng: number;
  distanceKm: number;
  deliveryRadiusKm: number;
  acceptedMaterials: MaterialClass[];
  processingCapabilities: string[];
  capacityTonnesPerMonth: number;
  availableCapacityTonnes: number;
  minQualityGrade: "A" | "B" | "C";
  gateFeePerTonneUsd: number;
  turnaroundHours: number;
  certifications: string[];
  rating: number;
  completedExchanges: number;
  transportSuitability: "Optimal" | "Good" | "Limited";
}

export interface ProjectRequirement {
  id: string;
  name: string;
  developer: string;
  siteAddress: string;
  lat: number;
  lng: number;
  distanceKm: number;
  materialClass: MaterialClass;
  neededTonnes: number;
  minQualityGrade: "A" | "B" | "C";
  requiredProcessing: string;
  deadlineDate: string;
  budgetPerTonneUsd: number;
  status: "urgent" | "open" | "partially_filled";
  filledTonnes: number;
}

export interface MarketplaceListing {
  id: string;
  lotId: string;
  siteName: string;
  organization: string;
  title: string;
  materialClass: MaterialClass;
  quantityTonnes: number;
  volumeM3: number;
  qualityGrade: "A" | "B" | "C";
  contaminationPct: number;
  available: boolean;
  askingPriceUsd: number | null; // null = free / haul-away
  processingRequired: string;
  locationLabel: string;
  distanceKm: number;
  lat: number;
  lng: number;
  imageUrl: string;
  postedAt: string;
  verified: boolean;
  modelVersion: string;
}

export interface MatchingWeights {
  material: number; // default 0.35
  quantity: number; // default 0.20
  proximity: number; // default 0.20
  quality: number; // default 0.15
  processing: number; // default 0.10
}

export interface HardFilterStatus {
  materialAccepted: boolean;
  listingAvailable: boolean;
  qualityMet: boolean;
  quantityCompatible: boolean;
  processingSupported: boolean;
  eligible: boolean;
}

export interface MatchCandidate {
  id: string;
  sourceLotId: string;
  sourceTitle: string;
  sourceMaterial: MaterialClass;
  sourceMassTonnes: number;
  targetType: "recycler" | "project";
  targetId: string;
  targetName: string;
  distanceKm: number;
  targetQuantityTonnes: number;
  scores: {
    material: number; // 0-100
    quantity: number; // 0-100
    proximity: number; // 0-100
    quality: number; // 0-100
    processing: number; // 0-100
  };
  weightedScore: number; // 0-100
  filters: HardFilterStatus;
  estimatedCo2eSavedKg: number;
  rationale: string;
}

export interface MaterialRequest {
  id: string;
  listingId: string;
  listingTitle: string;
  materialClass: MaterialClass;
  requesterName: string;
  requesterType: "recycler" | "project_owner";
  supplierSite: string;
  requestedTonnes: number;
  offeredPricePerTonne: number;
  pickupWindow: string;
  stage: TransactionStage;
  statusHistory: Array<{
    stage: TransactionStage;
    at: string;
    note: string;
  }>;
  notes: string;
  createdAt: string;
}

export interface ImpactSummary {
  totalMeasuredWasteTonnes: number;
  totalProcessedMassTonnes: number;
  recoveredMaterialMassTonnes: number;
  verifiedReusedTonnes: number;
  verifiedRecycledTonnes: number;
  estimatedPotentialTonnes: number;
  completedTransactionsCount: number;
  wasteDiversionRatePct: number; // D = verified reused+recycled / total measured × 100
  materialRecoveryRatePct: number; // R = recovered / total processed × 100
  estimatedCo2eSavingsTonnes: number;
  verifiedCo2eSavingsTonnes: number;
  monthlySeries: Array<{
    month: string;
    estimatedPotential: number;
    confirmedReused: number;
    confirmedRecycled: number;
    completedTx: number;
    diversionPct: number;
  }>;
  byMaterial: Array<{
    materialClass: MaterialClass;
    label: string;
    measuredTonnes: number;
    recoveredTonnes: number;
    co2eSavedTonnes: number;
    emissionFactor: number;
    color: string;
  }>;
}

export interface QuantificationInput {
  lengthM: number;
  widthM: number;
  heightM: number;
  shape: PileGeometryShape;
  materialClass: MaterialClass;
  calibrationMethod: CalibrationMethod;
  pixelCoverageRatio?: number; // fraction of pile area
}

export interface QuantificationResult {
  volumeM3: number;
  shapeFactorK: number;
  bulkDensityKgM3: number;
  massTonnes: number;
  confidenceLowTonnes: number;
  confidenceHighTonnes: number;
  uncertaintyPct: number;
  formulaTrace: string;
}
