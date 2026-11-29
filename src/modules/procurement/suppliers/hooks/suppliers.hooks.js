import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createSupplier,
  deleteSupplier,
  getSupplierById,
  getSuppliers,
  updateSupplier,
} from "../api/suppliers.api";

// -----get suppliers
export function useSuppliers(orgId, params) {
  return useQuery({
    queryKey: ["suppliers", orgId, params],
    queryFn: () => getSuppliers({ orgId, params }),
    select: (response) => response?.data || [],
    enabled: !!orgId,
  });
}

// -----create supplier (refreshes the supplier list after saving)
export function useCreateSupplier() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createSupplier,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["suppliers"] });
    },
  });
}

// -----single supplier details
export function useSupplier(orgId, supplierId) {
  return useQuery({
    queryKey: ["supplier", orgId, supplierId],
    queryFn: () => getSupplierById({ orgId, supplierId }),
    select: (response) => response?.data || null,
    enabled: !!orgId && !!supplierId,
    retry: false,
  });
}

// -----update supplier (refreshes the details and the list after saving)
export function useUpdateSupplier() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateSupplier,
    onSuccess: (_response, { orgId, supplierId }) => {
      queryClient.invalidateQueries({ queryKey: ["supplier", orgId, supplierId] });
      queryClient.invalidateQueries({ queryKey: ["suppliers"] });
    },
  });
}

// -----delete supplier
// onDeleted runs first (e.g. leave the details page), then the deleted supplier's
// cached details are dropped and the supplier list is refreshed.
export function useDeleteSupplier({ onDeleted } = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteSupplier,
    onSuccess: (_response, { orgId, supplierId }) => {
      onDeleted?.();
      queryClient.removeQueries({ queryKey: ["supplier", orgId, supplierId] });
      queryClient.invalidateQueries({ queryKey: ["suppliers"] });
    },
  });
}
