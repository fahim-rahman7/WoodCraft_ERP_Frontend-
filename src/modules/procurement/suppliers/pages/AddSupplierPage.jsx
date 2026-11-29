import { useNavigate } from 'react-router-dom';
import { useTenant } from '../../../../context/TenantContext';
import { useCreateSupplier } from '../hooks/suppliers.hooks';
import { SupplierFormPanel } from '../components/SupplierFormPanel';

// Opens as a slide-over panel on top of the Suppliers list (route: /suppliers/add)
export const AddSupplierPage = () => {
  const navigate = useNavigate();
  const { currentOrg } = useTenant();
  const { mutate: saveSupplier, isPending, error } = useCreateSupplier();

  const close = () => navigate('/suppliers');

  const handleSubmit = (values) => {
    // empty optional fields are not sent
    const data = {
      name: values.name,
      phone: values.phone,
      status: values.status,
      ...(values.email && { email: values.email }),
      ...(values.address && { address: values.address }),
    };

    saveSupplier(
      { orgId: currentOrg?._id, data },
      { onSuccess: () => navigate('/suppliers', { replace: true }) }
    );
  };

  return (
    <SupplierFormPanel
      title="Add New Supplier"
      description={`Register a vendor or timber concessionaire for ${currentOrg?.name || 'this workspace'} to use in purchase orders and goods receipts.`}
      submitLabel="Save Supplier"
      isPending={isPending}
      errorMessage={error ? error.response?.data?.message || 'Failed to save supplier. Please try again.' : ''}
      onSubmit={handleSubmit}
      onClose={close}
    />
  );
};
