import api from "../../../../api/axios";

// -----get purchase orders (filters: supplierId, status, search)
export const getPurchaseOrders = async (orgId, params) => {
  const res = await api.get("/procurement/purchase", {
    headers: { "x-organization-id": orgId },
    params,
  });
  return res.data;
};
