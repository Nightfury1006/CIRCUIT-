"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  createListingApi,
  createMaterialRequestApi,
  fetchAnalyses,
  fetchImpactSummary,
  fetchInventory,
  fetchListings,
  fetchMatches,
  fetchNearbyRecyclers,
  fetchProjects,
  fetchRequests,
  updateRequestStageApi,
} from "@/lib/api/endpoints";
import type {
  MarketplaceListing,
  MatchingWeights,
  TransactionStage,
} from "@/types";

export function useAnalyses() {
  return useQuery({
    queryKey: ["analyses"],
    queryFn: fetchAnalyses,
  });
}

export function useInventory() {
  return useQuery({
    queryKey: ["inventory"],
    queryFn: fetchInventory,
  });
}

export function useListings() {
  return useQuery({
    queryKey: ["listings"],
    queryFn: fetchListings,
  });
}

export function useMatches(weights?: MatchingWeights) {
  return useQuery({
    queryKey: ["matches", weights],
    queryFn: () => fetchMatches(weights),
  });
}

export function useNearbyRecyclers(radiusKm: number) {
  return useQuery({
    queryKey: ["recyclers", radiusKm],
    queryFn: () => fetchNearbyRecyclers(radiusKm),
  });
}

export function useProjects() {
  return useQuery({
    queryKey: ["projects"],
    queryFn: fetchProjects,
  });
}

export function useRequests() {
  return useQuery({
    queryKey: ["requests"],
    queryFn: fetchRequests,
  });
}

export function useImpactSummary() {
  return useQuery({
    queryKey: ["impact"],
    queryFn: fetchImpactSummary,
  });
}

export function useCreateListing() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Omit<MarketplaceListing, "id" | "postedAt">) =>
      createListingApi(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["listings"] });
      qc.invalidateQueries({ queryKey: ["inventory"] });
    },
  });
}

export function useCreateRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createMaterialRequestApi,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["requests"] });
    },
  });
}

export function useUpdateRequestStage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      stage,
      note,
    }: {
      id: string;
      stage: TransactionStage;
      note: string;
    }) => updateRequestStageApi(id, stage, note),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["requests"] });
    },
  });
}
