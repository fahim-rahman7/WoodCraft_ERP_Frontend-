import api from "../../../api/axios";

// -----stock summary of an org (filters: warehouseId, itemId, batchId)
export const getStockSummary = async (orgId, params) => {
  const res = await api.get("/inventory/stocks/summary", {
    headers: { "x-organization-id": orgId },
    params,
  });
  return res.data;
};
