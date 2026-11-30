import { useQuery } from "@tanstack/react-query";
import { getPurchaseOrders } from "../api/purchaseOrder.api";

// -----purchase order list (only call when org is selected)
export function usePurchaseOrders(orgId, params) {
  return useQuery({
    queryKey: ["purchase-orders", orgId, params],
    queryFn: () => getPurchaseOrders(orgId, params),
    enabled: !!orgId,
  });
}
