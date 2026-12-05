import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  approvePurchaseOrder,
  cancelPurchaseOrder,
  createPurchaseOrder,
  getGoodsReceipts,
  getItems,
  getPurchaseOrders,
  getSinglePurchaseOrder,
  updatePurchaseOrder,
} from "../api/purchaseOrder.api";

// -----purchase order list (only call when org is selected)
export function usePurchaseOrders(orgId, params) {
  return useQuery({
    queryKey: ["purchase-orders", orgId, params],
    queryFn: () => getPurchaseOrders(orgId, params),
    enabled: !!orgId,
  });
}

// -----single purchase order
export function useSinglePurchaseOrder(orgId, purchaseOrderId) {
  return useQuery({
    queryKey: ["purchase-order", orgId, purchaseOrderId],
    queryFn: () => getSinglePurchaseOrder(orgId, purchaseOrderId),
    enabled: !!orgId && !!purchaseOrderId,
    retry: false,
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

// -----update purchase order
export function useUpdatePurchaseOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updatePurchaseOrder,
    onSuccess: (_data, { orgId, purchaseOrderId }) => {
      // ----new supplier, date and notes show on the details page and in the list
      queryClient.invalidateQueries({
        queryKey: ["purchase-order", orgId, purchaseOrderId],
      });
      queryClient.invalidateQueries({ queryKey: ["purchase-orders"] });
    },
  });
}

// -----approve purchase order
export function useApprovePurchaseOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: approvePurchaseOrder,
    onSuccess: (_data, { orgId, purchaseOrderId }) => {
      // ----status changes on the details page and in the list
      queryClient.invalidateQueries({
        queryKey: ["purchase-order", orgId, purchaseOrderId],
      });
      queryClient.invalidateQueries({ queryKey: ["purchase-orders"] });
    },
  });
}

// -----cancel purchase order
export function useCancelPurchaseOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: cancelPurchaseOrder,
    onSuccess: (_data, { orgId, purchaseOrderId }) => {
      // ----status changes on the details page and in the list
      queryClient.invalidateQueries({
        queryKey: ["purchase-order", orgId, purchaseOrderId],
      });
      queryClient.invalidateQueries({ queryKey: ["purchase-orders"] });
    },
  });
}

// -----goods receipt list (owner and manager only on the backend)
export function useGoodsReceipts(orgId, params) {
  return useQuery({
    queryKey: ["goods-receipts", orgId, params],
    queryFn: () => getGoodsReceipts(orgId, params),
    enabled: !!orgId,
    retry: false,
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
