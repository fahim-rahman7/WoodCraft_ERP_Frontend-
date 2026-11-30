import api from "../../../../api/axios";

// -----get suppliers (filters: status, search)
export const getSuppliers = async (orgId, params) => {
  const res = await api.get("/procurement/suppliers", {
    headers: { "x-organization-id": orgId },
    params,
  });
  return res.data;
};

// -----get single supplier
export const getSingleSupplier = async (orgId, supplierId) => {
  const res = await api.get(`/procurement/suppliers/${supplierId}`, {
    headers: { "x-organization-id": orgId },
  });
  return res.data;
};

// -----create supplier
export const createSupplier = async ({ orgId, payload }) => {
  const res = await api.post("/procurement/suppliers", payload, {
    headers: { "x-organization-id": orgId },
  });
  return res.data;
};

// -----update supplier
export const updateSupplier = async ({ orgId, supplierId, payload }) => {
  const res = await api.patch(
    `/procurement/suppliers/${supplierId}`,
    payload,
    { headers: { "x-organization-id": orgId } },
  );
  return res.data;
};

// -----delete supplier
export const deleteSupplier = async ({ orgId, supplierId }) => {
  const res = await api.delete(`/procurement/suppliers/${supplierId}`, {
    headers: { "x-organization-id": orgId },
  });
  return res.data;
};
