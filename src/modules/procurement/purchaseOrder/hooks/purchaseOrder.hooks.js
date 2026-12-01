import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createPurchaseOrder,
  getItems,
  getPurchaseOrders,
} from "../api/purchaseOrder.api";

// -----purchase order list (only call when org is selected)
export function usePurchaseOrders(orgId, params) {
  return useQuery({
    queryKey: ["purchase-orders", orgId, params],
    queryFn: () => getPurchaseOrders(orgId, params),
    enabled: !!orgId,
  });
}

// -----create purchase order
export function useCreatePurchaseOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createPurchaseOrder,
    onSuccess: () => {
      // ----new po shows in the list
      queryClient.invalidateQueries({ queryKey: ["purchase-orders"] });
    },
  });
}

// -----item list for line items (only call when org is selected)
export function useItems(orgId, params) {
  return useQuery({
    queryKey: ["items", orgId, params],
    queryFn: () => getItems(orgId, params),
    enabled: !!orgId,
  });
}
