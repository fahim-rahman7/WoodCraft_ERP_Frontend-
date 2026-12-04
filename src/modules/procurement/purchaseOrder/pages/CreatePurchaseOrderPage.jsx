import {
  ArrowLeft,
  Check,
  ChevronDown,
  Info,
  Mail,
  MapPin,
  Phone,
  Plus,
  ShieldCheck,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useTenant } from "../../../../context/TenantContext";
import {
  formatCurrency,
  formatDate,
  formatNumber,
} from "../../../dashboard/components/dashboardTheme";
import { DashboardShell, PageHeader } from "../../../dashboard/components/shared";
import { useSuppliers } from "../../suppliers/hooks/suppliers.hooks";
import { useCreatePurchaseOrder, useItems } from "../hooks/purchaseOrder.hooks";

// -----design classes
const cardClass =
  "rounded-xl border border-[#ece4da] bg-white shadow-[0_1px_2px_rgba(60,35,20,0.05)]";
const labelClass =
  "mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5a3e2b]";
const inputClass =
  "w-full rounded-md border border-[#ddd0c1] bg-[#fdfbf8] px-3 py-2.5 text-sm text-[#2a1a10] placeholder:text-[#b8a898] focus:border-transparent focus:outline-none focus:ring-2 focus:ring-[#7a4a2a]";
const cellInputClass =
  "w-full rounded-md border border-[#ddd0c1] bg-[#fdfbf8] px-2.5 py-2 text-right font-mono text-sm text-[#2a1a10] focus:border-transparent focus:outline-none focus:ring-2 focus:ring-[#7a4a2a]";

// -----today as yyyy-mm-dd (min value of the date input)
const todayInput = () => new Date().toISOString().slice(0, 10);

// -----one empty line item
const emptyLine = (key) => ({
  key,
  itemId: "",
  orderedQuantity: "",
  unitPrice: "",
});

// -----line total (quantity x unit price)
const lineTotalOf = (line) =>
  (Number(line.orderedQuantity) || 0) * (Number(line.unitPrice) || 0);

// -----numbered card title (1 Order Details & Supplier)
const StepTitle = ({ number, title, right }) => {
  return (
    <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f1ebe3] px-5 py-3.5">
      <h2 className="flex items-center gap-2.5 font-serif text-base font-bold text-[#2a1a10]">
        <span className="flex h-6 w-6 items-center justify-center rounded bg-[#3b2213] font-mono text-xs text-white">
          {number}
        </span>
        {title}
      </h2>
      {right}
    </header>
  );
};

// -----select box with a chevron icon
const SelectBox = ({ value, onChange, children, className = "" }) => {
  return (
    <div className={`relative ${className}`}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${inputClass} cursor-pointer appearance-none pr-9`}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a6a52]" />
    </div>
  );
};

const CreatePurchaseOrderPage = () => {
  const navigate = useNavigate();

  // -----supplier from the url (?supplierId=... when opened from supplier details)
  const [searchParams] = useSearchParams();
  const supplierFromUrl = searchParams.get("supplierId") || "";

  // -----active org
  const { currentOrg } = useTenant();
  const orgId = currentOrg?._id;

  // -----active suppliers and items for the dropdowns
  const { data: suppliersData, isLoading: suppliersLoading } = useSuppliers(
    orgId,
    { status: "ACTIVE" },
  );
  const suppliers = suppliersData?.data ?? [];

  const { data: itemsData, isLoading: itemsLoading } = useItems(orgId, {
    status: "ACTIVE",
  });
  const items = itemsData?.data ?? [];

  // -----tanstack query data destracture
  const {
    mutate: createPurchaseOrder,
    isPending: createPending,
    error: createError,
  } = useCreatePurchaseOrder();

  // -----form values
  const [supplierId, setSupplierId] = useState(supplierFromUrl);
  const [expectedDate, setExpectedDate] = useState("");
  const [remarks, setRemarks] = useState("");
  const [lines, setLines] = useState([emptyLine("line-1")]);
  const [formError, setFormError] = useState("");

  // ----counter for new line keys
  const lineCounter = useRef(1);

  const selectedSupplier = suppliers.find((item) => item._id === supplierId);
  const itemById = (id) => items.find((item) => item._id === id);

  // -----summary numbers (only lines with an item)
  const filledLines = lines.filter((line) => line.itemId);
  const subtotal = filledLines.reduce(
    (sum, line) => sum + lineTotalOf(line),
    0,
  );
  const distinctItems = new Set(filledLines.map((line) => line.itemId)).size;

  // -----supplier change (old error is cleared)
  const handleSupplierChange = (value) => {
    setFormError("");
    setSupplierId(value);
  };

  // -----line item actions
  const handleAddLine = () => {
    lineCounter.current += 1;
    setLines((prev) => [...prev, emptyLine(`line-${lineCounter.current}`)]);
  };

  const handleRemoveLine = (key) => {
    setFormError("");
    setLines((prev) => prev.filter((line) => line.key !== key));
  };

  const handleLineChange = (key, field, value) => {
    setFormError("");
    setLines((prev) =>
      prev.map((line) => (line.key === key ? { ...line, [field]: value } : line)),
    );
  };

  // -----submit
  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError("");

    // ----same rules as the backend validation
    if (!supplierId) {
      setFormError("Please select a supplier.");
      return;
    }
    // ----supplier from the url may be inactive (not in the active list)
    if (!selectedSupplier) {
      setFormError("This supplier is not active. Please select an active supplier.");
      return;
    }
    if (filledLines.length === 0) {
      setFormError("Add at least one line item.");
      return;
    }
    const invalidLine = filledLines.find(
      (line) =>
        !(Number(line.orderedQuantity) > 0) ||
        line.unitPrice === "" ||
        Number(line.unitPrice) < 0,
    );
    if (invalidLine) {
      setFormError(
        "Every line needs a quantity greater than 0 and a unit price.",
      );
      return;
    }

    const purchaseOrderData = {
      supplierId,
      items: filledLines.map((line) => ({
        itemId: line.itemId,
        orderedQuantity: Number(line.orderedQuantity),
        unitPrice: Number(line.unitPrice),
      })),
      // ----empty field is not sent
      ...(expectedDate && { expectedDate }),
      ...(remarks.trim() && { remarks: remarks.trim() }),
    };

    createPurchaseOrder(
      { orgId, payload: purchaseOrderData },
      { onSuccess: () => navigate("/purchase-orders", { replace: true }) },
    );
  };

  const errorText =
    formError ||
    (createError
      ? createError.response?.data?.message ||
        "Failed to create purchase order. Please try again."
      : "");

  return (
    <DashboardShell>
      {/* ------back link (back to the supplier when opened from supplier details) */}
      <Link
        to={supplierFromUrl ? `/suppliers/${supplierFromUrl}` : "/purchase-orders"}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6b5d52] hover:text-[#2a1a10]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {supplierFromUrl ? "Back to Supplier" : "Back to Purchase Orders"}
      </Link>

      {/* ------page header */}
      <PageHeader
        eyebrow="Procurement · New Purchase Order"
        tag="Draft"
        title="Create Purchase Order"
        subtitle="Draft a new timber or hardware procurement request to a supplier."
      />

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3"
      >
        <div className="space-y-6 xl:col-span-2">
          {/* -------------step 1: order details and supplier */}
          <section className={cardClass}>
            <StepTitle number="1" title="Order Details & Supplier" />
            <div className="space-y-5 p-5">
              {/* ------supplier */}
              <div>
                <span className={labelClass}>
                  Supplier Selection <span className="text-red-600">*</span>
                </span>
                <SelectBox value={supplierId} onChange={handleSupplierChange}>
                  <option value="">
                    {suppliersLoading
                      ? "Loading suppliers..."
                      : "Select an active supplier"}
                  </option>
                  {suppliers.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.name}
                      {item.address ? ` · ${item.address}` : ""}
                    </option>
                  ))}
                </SelectBox>
                {selectedSupplier && (
                  <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-md bg-[#f6f0e9] px-3 py-2 text-xs text-[#5a3e2b]">
                    <span className="inline-flex items-center gap-1.5 font-mono">
                      <Phone className="h-3.5 w-3.5 text-[#8a6a52]" />
                      {selectedSupplier.phone}
                    </span>
                    {selectedSupplier.email && (
                      <span className="inline-flex items-center gap-1.5">
                        <Mail className="h-3.5 w-3.5 text-[#8a6a52]" />
                        {selectedSupplier.email}
                      </span>
                    )}
                  </p>
                )}
                {!suppliersLoading && supplierId && !selectedSupplier && (
                  <p className="mt-2 text-xs text-red-600">
                    This supplier is inactive or not found. Pick an active
                    supplier.
                  </p>
                )}
                {!suppliersLoading && suppliers.length === 0 && (
                  <p className="mt-2 text-xs text-red-600">
                    No active supplier found. Add a supplier first.
                  </p>
                )}
              </div>

              {/* ------order date and expected date */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <span className={labelClass}>Order Date</span>
                  <div className={`${inputClass} bg-[#f6f0e9] font-mono`}>
                    {formatDate(new Date())} (Today)
                  </div>
                </div>
                <div>
                  <label htmlFor="po-expected" className={labelClass}>
                    Expected Delivery Date
                  </label>
                  <input
                    id="po-expected"
                    type="date"
                    min={todayInput()}
                    value={expectedDate}
                    onChange={(e) => setExpectedDate(e.target.value)}
                    className={`${inputClass} font-mono`}
                  />
                </div>
              </div>

              {/* ------remarks */}
              <div>
                <label htmlFor="po-remarks" className={labelClass}>
                  Remarks / Inspection Notes
                </label>
                <textarea
                  id="po-remarks"
                  rows={3}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="e.g. Timber must be bark free round logs or kiln-seasoned planks. Moisture content test required at weighbridge."
                  className={`${inputClass} resize-none`}
                />
              </div>
            </div>
          </section>

          {/* -------------step 2: line items */}
          <section className={cardClass}>
            <StepTitle
              number="2"
              title="Order Line Items"
              right={
                <span className="rounded border border-[#e2d6c8] bg-[#f6f0e9] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5a3e2b]">
                  {filledLines.length} Items added
                </span>
              }
            />

            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#f1ebe3] bg-[#fbf8f4] font-mono text-[10px] uppercase tracking-wider text-[#8a7b6f]">
                    <th scope="col" className="w-10 px-4 py-3 font-semibold">
                      #
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Item & Specification
                    </th>
                    <th scope="col" className="w-24 px-3 py-3 text-right font-semibold">
                      Ordered Qty
                    </th>
                    <th scope="col" className="w-16 px-3 py-3 font-semibold">
                      Unit
                    </th>
                    <th scope="col" className="w-28 px-3 py-3 text-right font-semibold">
                      Unit Price (৳)
                    </th>
                    <th scope="col" className="w-32 px-3 py-3 text-right font-semibold">
                      Line Total (৳)
                    </th>
                    <th scope="col" className="w-10 px-2 py-3 font-semibold" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f1ebe3]">
                  {lines.map((line, index) => {
                    const item = itemById(line.itemId);
                    const wood = item?.woodAttributes || {};
                    return (
                      <tr key={line.key} className="align-top">
                        {/* ------line number */}
                        <td className="px-4 py-3 pt-5 font-mono text-xs text-[#8a7b6f]">
                          {String(index + 1).padStart(2, "0")}
                        </td>

                        {/* ------item select and spec */}
                        <td className="px-4 py-3">
                          <SelectBox
                            value={line.itemId}
                            onChange={(value) =>
                              handleLineChange(line.key, "itemId", value)
                            }
                          >
                            <option value="">
                              {itemsLoading ? "Loading items..." : "Select item"}
                            </option>
                            {items.map((option) => (
                              <option key={option._id} value={option._id}>
                                {option.name} ({option.sku})
                              </option>
                            ))}
                          </SelectBox>
                          {item && (
                            <p className="mt-1.5 font-mono text-[11px] text-[#8a7b6f]">
                              SKU: {item.sku}
                              {wood.grade ? ` · Grade ${wood.grade}` : ""}
                              {wood.species ? ` · ${wood.species}` : ""}
                            </p>
                          )}
                        </td>

                        {/* ------quantity */}
                        <td className="px-3 py-3">
                          <input
                            type="number"
                            min="0"
                            step="any"
                            value={line.orderedQuantity}
                            onChange={(e) =>
                              handleLineChange(
                                line.key,
                                "orderedQuantity",
                                e.target.value,
                              )
                            }
                            placeholder="0"
                            className={cellInputClass}
                          />
                        </td>

                        {/* ------unit (from item) */}
                        <td className="px-3 py-3 pt-5 font-mono text-xs text-[#5a3e2b]">
                          {item?.unit || "—"}
                        </td>

                        {/* ------unit price */}
                        <td className="px-3 py-3">
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={line.unitPrice}
                            onChange={(e) =>
                              handleLineChange(
                                line.key,
                                "unitPrice",
                                e.target.value,
                              )
                            }
                            placeholder="0.00"
                            className={cellInputClass}
                          />
                        </td>

                        {/* ------line total */}
                        <td className="px-3 py-3 pt-5 text-right font-mono text-sm font-semibold text-[#2a1a10]">
                          {formatCurrency(lineTotalOf(line))}
                        </td>

                        {/* ------remove line (one line always stays) */}
                        <td className="px-2 py-3 pt-4">
                          <button
                            type="button"
                            onClick={() => handleRemoveLine(line.key)}
                            disabled={lines.length === 1}
                            aria-label="Remove line"
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* ------add line */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#f1ebe3] px-5 py-3.5">
              <button
                type="button"
                onClick={handleAddLine}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#e2d6c8] bg-[#efe7dd] px-3.5 py-2 text-sm font-semibold text-[#3b2213] transition-colors hover:bg-[#e6dccf]"
              >
                <Plus className="h-4 w-4" />
                Add Line Item
              </button>
              {!itemsLoading && items.length === 0 && (
                <span className="text-xs text-red-600">
                  No active item found. Add items in Inventory first.
                </span>
              )}
            </div>
          </section>
        </div>

        {/* ------right side: summary and supplier */}
        <aside className="space-y-6 xl:sticky xl:top-20">
          {/* ------order summary */}
          <section className={cardClass}>
            <header className="flex items-center justify-between border-b border-[#f1ebe3] px-5 py-3.5">
              <h2 className="font-serif text-base font-bold text-[#2a1a10]">
                Order Summary
              </h2>
              <span className="rounded border border-[#e2d6c8] bg-[#f6f0e9] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5a3e2b]">
                BDT (৳)
              </span>
            </header>
            <div className="space-y-3 p-5">
              <div className="flex items-center justify-between text-sm text-[#5a3e2b]">
                <span>Itemized lines</span>
                <span className="font-mono font-semibold text-[#2a1a10]">
                  {filledLines.length} ({distinctItems} distinct)
                </span>
              </div>
              <div className="flex items-center justify-between text-sm text-[#5a3e2b]">
                <span>Items subtotal</span>
                <span className="font-mono font-semibold text-[#2a1a10]">
                  {formatCurrency(subtotal)}
                </span>
              </div>

              {/* ------total payable */}
              <div className="rounded-lg border border-[#e2d6c8] bg-[#fbf8f4] p-4">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6b5d52]">
                  Total payable obligation
                </p>
                <p className="mt-1 font-serif text-3xl font-bold text-[#2a1a10]">
                  {formatCurrency(subtotal)}
                </p>
                <p className="mt-1 text-[11px] text-[#8a7b6f]">
                  {formatNumber(filledLines.length)} line
                  {filledLines.length === 1 ? "" : "s"} · total is calculated
                  from the line items
                </p>
              </div>

              {/* ------form or backend error */}
              {errorText && (
                <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                  <TriangleAlert className="mt-px h-4 w-4 shrink-0" />
                  <span>{errorText}</span>
                </div>
              )}

              {/* ------buttons */}
              <button
                type="submit"
                disabled={createPending}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#3b2213] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#4d2e1a] disabled:opacity-50"
              >
                {!createPending && <Check className="h-4 w-4" />}
                {createPending ? "Creating..." : "Create Purchase Order"}
              </button>
              <button
                type="button"
                onClick={() => navigate("/purchase-orders")}
                className="w-full cursor-pointer py-1.5 text-sm font-semibold text-red-700 hover:underline"
              >
                Discard Order Draft
              </button>

              <p className="flex items-start gap-2 text-[11px] text-[#8a7b6f]">
                <Info className="mt-px h-3.5 w-3.5 shrink-0" />
                New orders are saved as DRAFT. They need approval before goods
                can be received.
              </p>
            </div>
          </section>

          {/* ------selected supplier */}
          <section className={cardClass}>
            <header className="flex items-center justify-between border-b border-[#f1ebe3] px-5 py-3.5">
              <h2 className="flex items-center gap-2 font-serif text-base font-bold text-[#2a1a10]">
                <ShieldCheck className="h-4 w-4 text-[#7a4a2a]" />
                Vendor Status
              </h2>
              {selectedSupplier && (
                <span className="inline-flex items-center gap-1.5 rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  {selectedSupplier.status}
                </span>
              )}
            </header>
            <div className="p-5">
              {selectedSupplier ? (
                <div className="space-y-2 text-sm text-[#5a3e2b]">
                  <p className="font-serif text-base font-bold text-[#2a1a10]">
                    {selectedSupplier.name}
                  </p>
                  <p className="flex items-center gap-2 font-mono">
                    <Phone className="h-3.5 w-3.5 text-[#8a6a52]" />
                    {selectedSupplier.phone}
                  </p>
                  {selectedSupplier.email && (
                    <p className="flex items-center gap-2">
                      <Mail className="h-3.5 w-3.5 text-[#8a6a52]" />
                      {selectedSupplier.email}
                    </p>
                  )}
                  {selectedSupplier.address && (
                    <p className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8a6a52]" />
                      {selectedSupplier.address}
                    </p>
                  )}
                  <Link
                    to={`/suppliers/${selectedSupplier._id}`}
                    className="inline-block pt-1 text-xs font-semibold text-[#7a4a2a] hover:underline"
                  >
                    View supplier profile →
                  </Link>
                </div>
              ) : (
                <p className="text-sm text-[#8a7b6f]">
                  Select a supplier to see its details here.
                </p>
              )}
            </div>
          </section>
        </aside>
      </form>
    </DashboardShell>
  );
};

export default CreatePurchaseOrderPage;
