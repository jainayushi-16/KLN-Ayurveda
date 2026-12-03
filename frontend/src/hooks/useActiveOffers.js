"use client";

import { useQuery } from "@tanstack/react-query";
import offerApi from "@/services/offer.api";

/**
 * Shared active-offers query.
 *
 * The banner, the offers section and the coupon selector all need the same
 * `/offers/active` payload. TanStack Query keeps a single cache entry for the
 * whole app, so mounting all three (or navigating between pages) results in
 * one network request instead of three.
 */
export function useActiveOffers() {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["active-offers"],
    queryFn: async () => {
      const res = await offerApi.getActiveOffers();
      return Array.isArray(res?.data) ? res.data : [];
    },
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });

  return {
    offers: data || [],
    loading: isLoading,
    refetch,
  };
}

export default useActiveOffers;
