import { useQuery } from "@tanstack/react-query";
import { getStockSummary } from "../api/stocks.api";

// -----stock summary (only call when org is selected)
export function useStockSummary(orgId, params) {
  return useQuery({
    queryKey: ["stocks", "summary", orgId, params],
    queryFn: () => getStockSummary(orgId, params),
    enabled: !!orgId,
  });
}
