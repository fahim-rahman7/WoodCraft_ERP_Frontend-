import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createItem,
  getCategories,
  getItems,
  getSingleItem,
} from "../api/items.api";

// -----item list (only call when org is selected)
export function useItems(orgId, params) {
  return useQuery({
    queryKey: ["items", orgId, params],
    queryFn: () => getItems(orgId, params),
    enabled: !!orgId,
  });
}

// -----single item
export function useSingleItem(orgId, itemId) {
  return useQuery({
    queryKey: ["item", orgId, itemId],
    queryFn: () => getSingleItem(orgId, itemId),
    enabled: !!orgId && !!itemId,
    retry: false,
  });
}

// -----create item
export function useCreateItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createItem,
    onSuccess: () => {
      // ----new item shows in the item list and in po line items
      queryClient.invalidateQueries({ queryKey: ["items"] });
    },
  });
}

// -----category list (owner and manager only on the backend)
export function useCategories(orgId, params) {
  return useQuery({
    queryKey: ["categories", orgId, params],
    queryFn: () => getCategories(orgId, params),
    enabled: !!orgId,
    retry: false,
  });
}
