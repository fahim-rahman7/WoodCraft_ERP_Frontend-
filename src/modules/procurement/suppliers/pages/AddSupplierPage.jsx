import { useNavigate } from "react-router-dom";
import { useTenant } from "../../../../context/TenantContext";
import SupplierFormPanel from "../components/SupplierFormPanel";
import { useCreateSupplier } from "../hooks/suppliers.hooks";

// -----add supplier (opens as a slide-over on top of the supplier list, route: /suppliers/add)
const AddSupplierPage = () => {
  const navigate = useNavigate();

  // -----active org
  const { currentOrg } = useTenant();

  // -----tanstack query data destracture
  const {
    mutate: createSupplier,
    isPending: createPending,
    error: createError,
  } = useCreateSupplier();

  const handleClose = () => navigate("/suppliers");

  const handleSubmit = (values) => {
    const supplierData = {
      name: values.name,
      phone: values.phone,
      status: values.status,
      // ----empty field is not sent
      ...(values.email && { email: values.email }),
      ...(values.address && { address: values.address }),
    };

    createSupplier(
      { orgId: currentOrg?._id, payload: supplierData },
      { onSuccess: () => navigate("/suppliers", { replace: true }) },
    );
  };

  return (
    <SupplierFormPanel
      title="Add New Supplier"
      description={`Register a vendor or timber concessionaire for ${currentOrg?.name || "this workspace"} to use in purchase orders and goods receipts.`}
      submitLabel="Save Supplier"
      isPending={createPending}
      errorMessage={
        createError
          ? createError.response?.data?.message ||
            "Failed to save supplier. Please try again."
          : ""
      }
      onSubmit={handleSubmit}
      onClose={handleClose}
    />
  );
};

export default AddSupplierPage;
