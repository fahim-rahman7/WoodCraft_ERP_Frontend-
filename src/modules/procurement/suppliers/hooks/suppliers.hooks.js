import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createSupplier,
  deleteSupplier,
  getSingleSupplier,
  getSuppliers,
  updateSupplier,
} from "../api/suppliers.api";

// -----supplier list (only call when org is selected)
export function useSuppliers(orgId, params) {
  return useQuery({
    queryKey: ["suppliers", orgId, params],
    queryFn: () => getSuppliers(orgId, params),
    enabled: !!orgId,
  });
}

// -----single supplier
export function useSingleSupplier(orgId, supplierId) {
  return useQuery({
    queryKey: ["supplier", orgId, supplierId],
    queryFn: () => getSingleSupplier(orgId, supplierId),
    enabled: !!orgId && !!supplierId,
    retry: false,
  });
}

// -----create supplier
export function useCreateSupplier() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createSupplier,
    onSuccess: () => {
      // ----new supplier shows in the list
      queryClient.invalidateQueries({ queryKey: ["suppliers"] });
    },
  });
}

// -----update supplier
export function useUpdateSupplier() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateSupplier,
    onSuccess: (_data, { orgId, supplierId }) => {
      // ----details page and list both change
      queryClient.invalidateQueries({
        queryKey: ["supplier", orgId, supplierId],
      });
      queryClient.invalidateQueries({ queryKey: ["suppliers"] });
    },
  });
}

// -----delete supplier
export function useDeleteSupplier() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteSupplier,
    onSuccess: () => {
      // ----deleted supplier leaves the list
      queryClient.invalidateQueries({ queryKey: ["suppliers"] });
    },
  });
}
