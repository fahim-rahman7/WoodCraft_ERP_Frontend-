import api from "../../../api/axios";

// -----get items of an org (filters: categoryId, itemType, status, search)
export const getItems = async (orgId, params) => {
  const res = await api.get("/inventory/items", {
    headers: { "x-organization-id": orgId },
    params,
  });
  return res.data;
};
