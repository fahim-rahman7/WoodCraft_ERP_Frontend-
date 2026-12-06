import { useQuery } from "@tanstack/react-query";
import { getItems } from "../api/items.api";

// -----item list (only call when org is selected)
export function useItems(orgId, params) {
  return useQuery({
    queryKey: ["items", orgId, params],
    queryFn: () => getItems(orgId, params),
    enabled: !!orgId,
  });
}
