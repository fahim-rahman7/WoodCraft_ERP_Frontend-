import api from "../../../../api/axios";

// -----get purchase orders (filters: supplierId, status, search)
export const getPurchaseOrders = async (orgId, params) => {
  const res = await api.get("/procurement/purchase", {
    headers: { "x-organization-id": orgId },
    params,
  });
  return res.data;
};

// -----create purchase order (backend saves it as DRAFT)
export const createPurchaseOrder = async ({ orgId, payload }) => {
  const res = await api.post("/procurement/purchase", payload, {
    headers: { "x-organization-id": orgId },
  });
  return res.data;
};

// -----items for the line item dropdown (filters: status, itemType, search)
export const getItems = async (orgId, params) => {
  const res = await api.get("/inventory/items", {
    headers: { "x-organization-id": orgId },
    params,
  });
  return res.data;
};
