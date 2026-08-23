// hook/useCvs.ts
import useSWR from "swr";
import { postFetcher } from "@/lib/fetcher";

export function useCvs(user_id: number | null, page: number, limit: number = 5) {
  const shouldFetch = typeof user_id === "number";

  const payload = {
    user_id,
    page,
    limit,
  };

  const { data, error, isLoading, mutate } = useSWR(
    shouldFetch ? ["/api/get/get-cvs", payload] : null,
    postFetcher,
    {
      keepPreviousData: true,
      revalidateOnFocus: false,
      revalidateIfStale: false,
      dedupingInterval: 5000,
    }
  );

  return {
    cvs: data?.cv || [],
    paginations: data?.pagination || { totalPages: 1 },
    isLoading,
    error,
    mutate,
  };
}
