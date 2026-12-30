import type {
  AiAnalysis,
  ImpactSummary,
  MarketplaceListing,
  MatchCandidate,
  MaterialRequest,
  MatchingWeights,
  ProjectRequirement,
  QuantificationInput,
  QuantificationResult,
  RecyclerProfile,
  TransactionStage,
  UserRole,
  WasteLot,
} from "@/types";
import {
  calculateQuantification,
  computeWeightedScore,
} from "@/lib/calculations";
import {
  MOCK_ANALYSES,
  MOCK_IMPACT,
  MOCK_LISTINGS,
  MOCK_MATCH_CANDIDATES,
  MOCK_PROJECTS,
  MOCK_RECYCLERS,
  MOCK_REQUESTS,
  MOCK_WASTE_LOTS,
} from "@/lib/mock-data";
import { apiRequest, USE_MOCK_API } from "./client";

/**
 * Exact REST endpoint map matching CIRCUIT PDF Section 6 (pages 6–7).
 */
export const API_ENDPOINTS = {
  register: "/api/v1/auth/register",
  login: "/api/v1/auth/login",
  uploadWaste: "/api/v1/waste/upload",
  runAnalysis: (id: string) => `/api/v1/analysis/${id}/run`,
  getAnalysis: (id: string) => `/api/v1/analysis/${id}`,
  estimateQuantification: "/api/v1/quantification/estimate",
  inventory: "/api/v1/waste/inventory",
  listings: "/api/v1/listings",
  matches: "/api/v1/matches",
  nearbyRecyclers: "/api/v1/recyclers/nearby",
  requests: "/api/v1/requests",
  updateRequest: (id: string) => `/api/v1/requests/${id}`,
  impactAnalytics: "/api/v1/analytics/impact",
} as const;

const delay = (ms = 260) => new Promise((r) => setTimeout(r, ms));

// In-memory state for interactive mock mutations across client navigation
let localListings = [...MOCK_LISTINGS];
let localRequests = [...MOCK_REQUESTS];
let localLots = [...MOCK_WASTE_LOTS];

export async function loginApi(payload: {
  email: string;
  password: string;
  role: UserRole;
}) {
  if (!USE_MOCK_API) {
    return apiRequest(API_ENDPOINTS.login, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }
  await delay(350);
  return {
    access_token: "mock-jwt-circuit-access",
    refresh_token: "mock-jwt-circuit-refresh",
    role: payload.role,
  };
}

export async function registerApi(payload: {
  name: string;
  email: string;
  password: string;
  organization: string;
  role: UserRole;
}) {
  if (!USE_MOCK_API) {
    return apiRequest(API_ENDPOINTS.register, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }
  await delay(400);
  return { ok: true, id: `org-${Date.now()}` };
}

export async function fetchAnalyses(): Promise<AiAnalysis[]> {
  if (!USE_MOCK_API) {
    return apiRequest<AiAnalysis[]>("/api/v1/analysis");
  }
  await delay(200);
  return MOCK_ANALYSES;
}

export async function fetchAnalysisById(id: string): Promise<AiAnalysis> {
  if (!USE_MOCK_API) {
    return apiRequest<AiAnalysis>(API_ENDPOINTS.getAnalysis(id));
  }
  await delay(220);
  return MOCK_ANALYSES.find((a) => a.id === id) ?? MOCK_ANALYSES[0];
}

export async function runQuantificationApi(
  input: QuantificationInput
): Promise<QuantificationResult> {
  if (!USE_MOCK_API) {
    return apiRequest<QuantificationResult>(
      API_ENDPOINTS.estimateQuantification,
      {
        method: "POST",
        body: JSON.stringify(input),
      }
    );
  }
  await delay(120);
  return calculateQuantification(input);
}

export async function fetchInventory(): Promise<WasteLot[]> {
  if (!USE_MOCK_API) {
    return apiRequest<WasteLot[]>(API_ENDPOINTS.inventory);
  }
  await delay(200);
  return localLots;
}

export async function fetchListings(): Promise<MarketplaceListing[]> {
  if (!USE_MOCK_API) {
    return apiRequest<MarketplaceListing[]>(API_ENDPOINTS.listings);
  }
  await delay(180);
  return localListings;
}

export async function createListingApi(
  payload: Omit<MarketplaceListing, "id" | "postedAt">
): Promise<MarketplaceListing> {
  if (!USE_MOCK_API) {
    return apiRequest<MarketplaceListing>(API_ENDPOINTS.listings, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }
  await delay(280);
  const created: MarketplaceListing = {
    ...payload,
    id: `lst-${Date.now()}`,
    postedAt: new Date().toISOString(),
  };
  localListings = [created, ...localListings];
  localLots = localLots.map((l) =>
    l.id === payload.lotId ? { ...l, listed: true } : l
  );
  return created;
}

export async function fetchMatches(
  weights?: MatchingWeights
): Promise<MatchCandidate[]> {
  if (!USE_MOCK_API) {
    return apiRequest<MatchCandidate[]>(API_ENDPOINTS.matches);
  }
  await delay(160);
  const list = MOCK_MATCH_CANDIDATES.map((m) => ({
    ...m,
    weightedScore: weights ? computeWeightedScore(m.scores, weights) : m.weightedScore,
  }));
  return list.sort((a, b) => {
    if (a.filters.eligible !== b.filters.eligible) {
      return a.filters.eligible ? -1 : 1;
    }
    return b.weightedScore - a.weightedScore;
  });
}

export async function fetchNearbyRecyclers(
  radiusKm = 50
): Promise<RecyclerProfile[]> {
  if (!USE_MOCK_API) {
    return apiRequest<RecyclerProfile[]>(
      `${API_ENDPOINTS.nearbyRecyclers}?radius_km=${radiusKm}`
    );
  }
  await delay(180);
  return MOCK_RECYCLERS.filter((r) => r.distanceKm <= radiusKm).sort(
    (a, b) => a.distanceKm - b.distanceKm
  );
}

export async function fetchProjects(): Promise<ProjectRequirement[]> {
  if (!USE_MOCK_API) {
    return apiRequest<ProjectRequirement[]>("/api/v1/projects");
  }
  await delay(160);
  return MOCK_PROJECTS;
}

export async function fetchRequests(): Promise<MaterialRequest[]> {
  if (!USE_MOCK_API) {
    return apiRequest<MaterialRequest[]>(API_ENDPOINTS.requests);
  }
  await delay(180);
  return localRequests;
}

export async function createMaterialRequestApi(payload: {
  listingId: string;
  listingTitle: string;
  materialClass: MaterialRequest["materialClass"];
  requesterName: string;
  requesterType: "recycler" | "project_owner";
  supplierSite: string;
  requestedTonnes: number;
  offeredPricePerTonne: number;
  pickupWindow: string;
  notes: string;
}): Promise<MaterialRequest> {
  if (!USE_MOCK_API) {
    return apiRequest<MaterialRequest>(API_ENDPOINTS.requests, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }
  await delay(280);
  const now = new Date().toISOString();
  const created: MaterialRequest = {
    ...payload,
    id: `req-${Math.floor(4500 + Math.random() * 500)}`,
    stage: "requested",
    createdAt: now,
    statusHistory: [
      { stage: "requested", at: now, note: "Submitted via Circular Marketplace." },
    ],
  };
  localRequests = [created, ...localRequests];
  return created;
}

export async function updateRequestStageApi(
  id: string,
  stage: TransactionStage,
  note: string
): Promise<MaterialRequest> {
  if (!USE_MOCK_API) {
    return apiRequest<MaterialRequest>(API_ENDPOINTS.updateRequest(id), {
      method: "PATCH",
      body: JSON.stringify({ stage, note }),
    });
  }
  await delay(200);
  const now = new Date().toISOString();
  let updated: MaterialRequest | undefined;
  localRequests = localRequests.map((req) => {
    if (req.id !== id) return req;
    updated = {
      ...req,
      stage,
      statusHistory: [...req.statusHistory, { stage, at: now, note }],
    };
    return updated;
  });
  return updated ?? localRequests[0];
}

export async function fetchImpactSummary(): Promise<ImpactSummary> {
  if (!USE_MOCK_API) {
    return apiRequest<ImpactSummary>(API_ENDPOINTS.impactAnalytics);
  }
  await delay(180);
  return MOCK_IMPACT;
}
