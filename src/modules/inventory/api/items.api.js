import api from "../../../api/axios";

// -----get items of an org (filters: categoryId, itemType, status, search)
export const getItems = async (orgId, params) => {
  const res = await api.get("/inventory/items", {
    headers: { "x-organization-id": orgId },
    params,
  });
  return res.data;
};

// -----get single item (category name comes with it)
export const getSingleItem = async (orgId, itemId) => {
  const res = await api.get(`/inventory/items/${itemId}`, {
    headers: { "x-organization-id": orgId },
  });
  return res.data;
};

// -----create item (sku must be unique in the org)
export const createItem = async ({ orgId, payload }) => {
  const res = await api.post("/inventory/items", payload, {
    headers: { "x-organization-id": orgId },
  });
  return res.data;
};

// -----categories for the item form (filters: status, search)
export const getCategories = async (orgId, params) => {
  const res = await api.get("/inventory/category", {
    headers: { "x-organization-id": orgId },
    params,
  });
  return res.data;
};
