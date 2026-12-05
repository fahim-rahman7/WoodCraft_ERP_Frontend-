import api from "../../../../api/axios";

// -----get purchase orders (filters: supplierId, status, search)
export const getPurchaseOrders = async (orgId, params) => {
  const res = await api.get("/procurement/purchase", {
    headers: { "x-organization-id": orgId },
    params,
  });
  return res.data;
};

// -----get single purchase order
export const getSinglePurchaseOrder = async (orgId, purchaseOrderId) => {
  const res = await api.get(`/procurement/purchase/${purchaseOrderId}`, {
    headers: { "x-organization-id": orgId },
  });
  return res.data;
};

// -----update purchase order (only DRAFT or PENDING)
// ----payload: { supplierId?, expectedDate?, remarks? } (expectedDate "" removes the date)
export const updatePurchaseOrder = async ({ orgId, purchaseOrderId, payload }) => {
  const res = await api.patch(`/procurement/purchase/${purchaseOrderId}`, payload, {
    headers: { "x-organization-id": orgId },
  });
  return res.data;
};

// -----approve purchase order (only DRAFT or PENDING)
export const approvePurchaseOrder = async ({ orgId, purchaseOrderId }) => {
  const res = await api.post(
    `/procurement/purchase/${purchaseOrderId}/approve`,
    {},
    { headers: { "x-organization-id": orgId } },
  );
  return res.data;
};

// -----cancel purchase order (not RECEIVED or already CANCELLED)
export const cancelPurchaseOrder = async ({ orgId, purchaseOrderId }) => {
  const res = await api.post(
    `/procurement/purchase/${purchaseOrderId}/cancel`,
    {},
    { headers: { "x-organization-id": orgId } },
  );
  return res.data;
};

// -----goods receipts (backend has no po filter, page filters by purchaseOrderId)
export const getGoodsReceipts = async (orgId, params) => {
  const res = await api.get("/inventory/goods-receipts", {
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
