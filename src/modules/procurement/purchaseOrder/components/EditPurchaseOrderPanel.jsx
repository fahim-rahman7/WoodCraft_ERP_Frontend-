import { Check, ChevronDown, Lock, Mail, Phone, TriangleAlert, X } from "lucide-react";
import { useEffect, useState } from "react";
import { formatCurrency, formatDate } from "../../../dashboard/components/dashboardTheme";
import { useSuppliers } from "../../suppliers/hooks/suppliers.hooks";

// -----design classes
const inputClass =
  "w-full rounded-md border border-[#ddd0c1] bg-[#fdfbf8] px-3 py-2.5 text-sm text-[#2a1a10] placeholder:text-[#b8a898] focus:border-transparent focus:outline-none focus:ring-2 focus:ring-[#7a4a2a]";
const labelClass = "text-xs font-semibold text-[#2a1a10]";
const hintClass = "mt-1 text-[11px] text-[#8a7b6f]";

// -----date as input value (2026-12-20T00:00:00.000Z -> 2026-12-20)
const toInputDate = (date) => (date ? new Date(date).toISOString().slice(0, 10) : "");

// -----today as input value (2026-12-05)
const todayInput = () => new Date().toISOString().slice(0, 10);

// -----section title with step number
const SectionTitle = ({ title, step }) => {
  return (
    <div className="flex items-center justify-between border-b border-[#f1ebe3] pb-2">
      <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#2a1a10]">
        {title}
      </h3>
      <span className="font-mono text-[10px] text-[#8a7b6f]">{step}</span>
    </div>
  );
};

// -----label, input and hint of one field
const Field = ({ label, required, hint, optional, children }) => {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <span className={labelClass}>
          {label}
          {required && <span className="ml-0.5 text-red-600">*</span>}
        </span>
        {optional && (
          <span className="font-mono text-[10px] text-[#8a7b6f]">Optional</span>
        )}
      </div>
      {children}
      {hint && <p className={hintClass}>{hint}</p>}
    </div>
  );
};

// -----slide-over edit form for a DRAFT or PENDING purchase order
// ----onSubmit gets only the changed fields: { supplierId?, expectedDate?, remarks? }
const EditPurchaseOrderPanel = ({
  orgId,
  purchaseOrder,
  isPending = false,
  errorMessage,
  onSubmit,
  onClose,
}) => {
  // -----first values (used to find what changed)
  const currentSupplier = purchaseOrder.supplierId || {};
  const initial = {
    supplierId: currentSupplier._id || "",
    expectedDate: toInputDate(purchaseOrder.expectedDate),
    remarks: purchaseOrder.remarks || "",
  };

  // -----form values
  const [form, setForm] = useState(initial);
  const [formError, setFormError] = useState("");

  // -----active suppliers for the dropdown
  const { data: suppliersData, isLoading: suppliersLoading } = useSuppliers(
    orgId,
    { status: "ACTIVE" },
  );
  const suppliers = suppliersData?.data ?? [];

  // ----current supplier may be inactive now, it stays in the dropdown so the po can keep it
  const currentIsActive = suppliers.some((item) => item._id === initial.supplierId);
  const keepsCurrent = form.supplierId === initial.supplierId;
  const selectedSupplier =
    suppliers.find((item) => item._id === form.supplierId) ||
    (keepsCurrent ? currentSupplier : null);

  // ----old past date stays allowed, a new date starts from today
  const minDate =
    initial.expectedDate && initial.expectedDate < todayInput()
      ? initial.expectedDate
      : todayInput();

  const items = purchaseOrder.items || [];

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setFormError("");
  };

  // -----esc key closes the panel
  useEffect(() => {
    const handleKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.supplierId) {
      setFormError("Please select a supplier.");
      return;
    }

    // ----send only the fields that changed
    const payload = {};
    if (form.supplierId !== initial.supplierId) {
      payload.supplierId = form.supplierId;
    }
    if (form.expectedDate !== initial.expectedDate) {
      payload.expectedDate = form.expectedDate;
    }
    if (form.remarks.trim() !== initial.remarks.trim()) {
      payload.remarks = form.remarks.trim();
    }

    onSubmit(payload);
  };

  const shownError = formError || errorMessage;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* ------backdrop (click to close) */}
      <div
        className="absolute inset-0 bg-[#2a1a10]/30 backdrop-blur-[2px]"
        onClick={onClose}
      />

      {/* ------panel */}
      <aside className="relative flex h-full w-full max-w-xl flex-col bg-white shadow-2xl">
        {/* ------header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#ece4da] bg-[#fbf8f4] px-6 py-5">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6b5d52]">
              Procurement · Purchase Order
            </p>
            <h2 className="mt-1 font-serif text-2xl font-bold text-[#2a1a10]">
              Edit {purchaseOrder.purchaseOrderNumber}
            </h2>
            <p className="mt-1 text-xs text-[#6b5d52]">
              Only draft and pending orders can be edited.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[#e2d6c8] bg-white text-[#3b2213] transition-colors hover:bg-[#f6f0e9]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-7 overflow-y-auto px-6 py-5">
            {/* ------form or backend error */}
            {shownError && (
              <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                <TriangleAlert className="mt-px h-4 w-4 shrink-0" />
                <span>{shownError}</span>
              </div>
            )}

            {/* -------------step 1: supplier */}
            <section className="space-y-4">
              <SectionTitle title="Supplier" step="Step 1 of 3" />
              <Field label="Supplier" required>
                <div className="relative">
                  <select
                    value={form.supplierId}
                    onChange={handleChange("supplierId")}
                    className={`${inputClass} cursor-pointer appearance-none pr-9`}
                  >
                    <option value="">Select a supplier</option>
                    {/* ----inactive current supplier (not in the active list) */}
                    {initial.supplierId && !currentIsActive && (
                      <option value={initial.supplierId}>
                        {currentSupplier.name || "Current supplier"}
                        {suppliersLoading ? "" : " (inactive)"}
                      </option>
                    )}
                    {suppliers.map((supplier) => (
                      <option key={supplier._id} value={supplier._id}>
                        {supplier.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a6a52]" />
                </div>

                {selectedSupplier && (
                  <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-md bg-[#f6f0e9] px-3 py-2 text-xs text-[#5a3e2b]">
                    {selectedSupplier.phone && (
                      <span className="inline-flex items-center gap-1.5 font-mono">
                        <Phone className="h-3.5 w-3.5 text-[#8a6a52]" />
                        {selectedSupplier.phone}
                      </span>
                    )}
                    {selectedSupplier.email && (
                      <span className="inline-flex items-center gap-1.5">
                        <Mail className="h-3.5 w-3.5 text-[#8a6a52]" />
                        {selectedSupplier.email}
                      </span>
                    )}
                  </p>
                )}

                {!suppliersLoading && !currentIsActive && keepsCurrent && (
                  <p className="mt-2 text-[11px] text-amber-700">
                    This supplier is inactive now. You can keep it, or pick an
                    active supplier.
                  </p>
                )}
              </Field>
            </section>

            {/* -------------step 2: dates */}
            <section className="space-y-4">
              <SectionTitle title="Delivery Schedule" step="Step 2 of 3" />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Order Date" hint="Set when the PO was created.">
                  <input
                    type="text"
                    readOnly
                    value={formatDate(purchaseOrder.orderDate || purchaseOrder.createdAt)}
                    className={`${inputClass} cursor-not-allowed bg-[#f6f0e9] text-[#6b5d52]`}
                  />
                </Field>
                <Field
                  label="Expected Delivery"
                  optional
                  hint="Leave empty if the date is not fixed yet."
                >
                  <input
                    type="date"
                    min={minDate}
                    value={form.expectedDate}
                    onChange={handleChange("expectedDate")}
                    className={inputClass}
                  />
                </Field>
              </div>
            </section>

            {/* -------------step 3: notes */}
            <section className="space-y-4">
              <SectionTitle title="Consignment Notes" step="Step 3 of 3" />
              <Field label="Remarks" optional>
                <textarea
                  rows={4}
                  value={form.remarks}
                  onChange={handleChange("remarks")}
                  placeholder="e.g. Deliver to Savar Yard. Moisture test at the weighbridge."
                  className={`${inputClass} resize-none`}
                />
              </Field>
            </section>

            {/* ------line items are locked (backend does not recalculate totals on edit) */}
            <div className="flex items-start gap-3 rounded-lg border border-[#ece4da] bg-[#fbf8f4] p-4">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#8a6a52]" />
              <div>
                <p className="text-xs font-semibold text-[#2a1a10]">
                  Line items are locked
                </p>
                <p className="mt-0.5 text-[11px] text-[#8a7b6f]">
                  {items.length} line {items.length === 1 ? "item" : "items"} ·{" "}
                  {formatCurrency(purchaseOrder.totalAmount)}. Items, quantity
                  and price can&apos;t be changed after the PO is created.
                </p>
              </div>
            </div>
          </div>

          {/* ------cancel and save */}
          <div className="flex items-center justify-between gap-3 border-t border-[#ece4da] bg-[#fbf8f4] px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-md border border-[#e2d6c8] bg-white px-4 py-2 text-sm font-semibold text-[#3b2213] transition-colors hover:bg-[#f6f0e9]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#3b2213] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#4d2e1a] disabled:opacity-50"
            >
              {!isPending && <Check className="h-4 w-4" />}
              {isPending ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
};

export default EditPurchaseOrderPanel;
