import api from '../../../../api/axios';

// -----get suppliers
export const getSuppliers = async ({ orgId, params } = {}) => {
  const res = await api.get('/procurement/suppliers', {
    headers: { 'x-organization-id': orgId },
    params,
  });
  return res.data;
};

// -----create supplier
export const createSupplier = async ({ orgId, data }) => {
  const res = await api.post('/procurement/suppliers', data, {
    headers: { 'x-organization-id': orgId },
  });
  return res.data;
};

// -----get single supplier
export const getSupplierById = async ({ orgId, supplierId }) => {
  const res = await api.get(`/procurement/suppliers/${supplierId}`, {
    headers: { 'x-organization-id': orgId },
  });
  return res.data;
};

// -----update supplier
export const updateSupplier = async ({ orgId, supplierId, data }) => {
  const res = await api.patch(`/procurement/suppliers/${supplierId}`, data, {
    headers: { 'x-organization-id': orgId },
  });
  return res.data;
};

// -----delete supplier
export const deleteSupplier = async ({ orgId, supplierId }) => {
  const res = await api.delete(`/procurement/suppliers/${supplierId}`, {
    headers: { 'x-organization-id': orgId },
  });
  return res.data;
};
