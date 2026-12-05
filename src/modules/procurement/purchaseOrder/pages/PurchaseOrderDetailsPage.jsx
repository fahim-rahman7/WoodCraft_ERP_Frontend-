import {
  ArrowLeft,
  Ban,
  CalendarDays,
  Check,
  ClipboardList,
  Hourglass,
  Mail,
  MapPin,
  PackageCheck,
  Pencil,
  Phone,
  Plus,
  StickyNote,
  Truck,
  TriangleAlert,
  UserRound,
  X,
} from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTenant } from "../../../../context/TenantContext";
import {
  formatCurrency,
  formatDate,
  formatNumber,
  formatPercent,
  shortId,
} from "../../../dashboard/components/dashboardTheme";
import {
  ActionButton,
  ConfirmDialog,
  DashboardShell,
  EmptyState,
  ProgressBar,
  TableHeader,
} from "../../../dashboard/components/shared";
import EditPurchaseOrderPanel from "../components/EditPurchaseOrderPanel";
import PoStatusBadge from "../components/PoStatusBadge";
import {
  useApprovePurchaseOrder,
  useCancelPurchaseOrder,
  useGoodsReceipts,
  useSinglePurchaseOrder,
  useUpdatePurchaseOrder,
} from "../hooks/purchaseOrder.hooks";

// -----design classes
const cardClass =
  "rounded-xl border border-[#ece4da] bg-white shadow-[0_1px_2px_rgba(60,35,20,0.05)]";
const smallLabel =
  "font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8a7b6f]";

// -----po statuses that are still running
const openStatuses = ["DRAFT", "PENDING", "APPROVED", "PARTIALLY_RECEIVED"];

// -----sum of one field in a list
const sumBy = (list, pick) =>
  list.reduce((total, item) => total + (Number(pick(item)) || 0), 0);

// -----time as 09:30 AM
const timeOf = (date) =>
  date
    ? new Date(date).toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      })
    : "";

// -----state of the 4 lifecycle steps for each status (done / current / pending / cancelled)
const stepStates = {
  DRAFT: ["done", "current", "pending", "pending"],
  PENDING: ["done", "current", "pending", "pending"],
  APPROVED: ["done", "done", "current", "pending"],
  PARTIALLY_RECEIVED: ["done", "done", "current", "pending"],
  RECEIVED: ["done", "done", "done", "done"],
  CANCELLED: ["done", "cancelled", "cancelled", "cancelled"],
};

// -----step card colors
const stepStyle = {
  done: "border-emerald-200 bg-emerald-50/60",
  current: "border-[#c9b39c] bg-[#f6efe6] ring-1 ring-[#c9b39c]",
  pending: "border-[#ece4da] bg-[#fbf8f4] opacity-70",
  cancelled: "border-[#ece4da] bg-[#fbf8f4] opacity-50",
};

// -----step icon by state
const StepIcon = ({ state }) => {
  if (state === "done") {
    return (
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
        <Check className="h-4 w-4" />
      </span>
    );
  }
  if (state === "current") {
    return (
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3b2213] text-white">
        <Hourglass className="h-3.5 w-3.5" />
      </span>
    );
  }
  if (state === "cancelled") {
    return (
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-300 text-white">
        <X className="h-4 w-4" />
      </span>
    );
  }
  return (
    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#d9cbbb] bg-white text-[#a89888]">
      <Hourglass className="h-3.5 w-3.5" />
    </span>
  );
};

// -----small info card (supplier, order date, delivery ...)
const InfoCard = ({ label, icon: Icon, children }) => {
  return (
    <div className={`${cardClass} p-4`}>
      <div className="flex items-start justify-between gap-2">
        <span className={smallLabel}>{label}</span>
        {Icon && <Icon className="h-4 w-4 text-[#8a6a52]" />}
      </div>
      <div className="mt-2">{children}</div>
    </div>
  );
};

// -----back to po list link
const BackLink = () => {
  return (
    <Link
      to="/purchase-orders"
      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6b5d52] hover:text-[#2a1a10]"
    >
      <ArrowLeft className="h-3.5 w-3.5" />
      Back to Purchase Orders
    </Link>
  );
};

const PurchaseOrderDetailsPage = () => {
  const { purchaseOrderId } = useParams();

  // -----active org
  const { currentOrg } = useTenant();
  const orgId = currentOrg?._id;

  // -----edit panel and cancel confirm popup
  const [editOpen, setEditOpen] = useState(false);
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);

  // -----purchase order details
  const {
    data: purchaseOrderData,
    isLoading: purchaseOrderLoading,
    error: purchaseOrderError,
  } = useSinglePurchaseOrder(orgId, purchaseOrderId);
  const purchaseOrder = purchaseOrderData?.data;

  // -----goods receipts of this po (filtered here, backend has no po filter)
  const {
    data: goodsReceiptsData,
    isLoading: goodsReceiptsLoading,
    isError: goodsReceiptsError,
  } = useGoodsReceipts(orgId);
  const goodsReceipts = (goodsReceiptsData?.data ?? []).filter(
    (grn) => (grn.purchaseOrderId?._id || grn.purchaseOrderId) === purchaseOrderId,
  );

  // -----tanstack query data destracture
  const {
    mutate: updatePurchaseOrder,
    isPending: updatePending,
    error: updateError,
    reset: updateReset,
  } = useUpdatePurchaseOrder();
  const {
    mutate: approvePurchaseOrder,
    isPending: approvePending,
    error: approveError,
  } = useApprovePurchaseOrder();
  const {
    mutate: cancelPurchaseOrder,
    isPending: cancelPending,
    error: cancelError,
    reset: cancelReset,
  } = useCancelPurchaseOrder();

  // -----edit
  const handleOpenEdit = () => {
    updateReset();
    setEditOpen(true);
  };

  const handleCloseEdit = () => {
    setEditOpen(false);
    updateReset();
  };

  const handleUpdate = (payload) => {
    // ----nothing changed, no need to call the api
    if (Object.keys(payload).length === 0) {
      setEditOpen(false);
      return;
    }
    updatePurchaseOrder(
      { orgId, purchaseOrderId, payload },
      { onSuccess: () => setEditOpen(false) },
    );
  };

  // -----approve
  const handleApprove = () => {
    approvePurchaseOrder({ orgId, purchaseOrderId });
  };

  // -----cancel
  const handleCancel = () => {
    cancelPurchaseOrder(
      { orgId, purchaseOrderId },
      { onSuccess: () => setConfirmCancelOpen(false) },
    );
  };

  const handleCloseCancel = () => {
    setConfirmCancelOpen(false);
    cancelReset();
  };

  // -----loading skeleton
  if (purchaseOrderLoading) {
    return (
      <DashboardShell>
        <div className="animate-pulse space-y-4">
          <div className="h-3 w-40 rounded bg-[#efe7dd]" />
          <div className="h-9 w-2/5 rounded bg-[#efe7dd]" />
          <div className="h-28 rounded-xl bg-white" />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
            {[0, 1, 2, 3, 4].map((n) => (
              <div key={n} className="h-24 rounded-xl bg-white" />
            ))}
          </div>
          <div className="h-60 rounded-xl bg-white" />
        </div>
      </DashboardShell>
    );
  }

  // -----not found or api failed
  if (purchaseOrderError || !purchaseOrder) {
    const statusCode = purchaseOrderError?.response?.status;
    const notFound = statusCode === 404 || statusCode === 400;
    return (
      <DashboardShell>
        <BackLink />
        <EmptyState
          icon={ClipboardList}
          title={notFound ? "Purchase order not found" : "Failed to load purchase order"}
          text={
            notFound
              ? "It may have been removed or the link is wrong."
              : "Please try again in a moment."
          }
        />
      </DashboardShell>
    );
  }

  const { status } = purchaseOrder;
  const supplier = purchaseOrder.supplierId || {};
  const items = purchaseOrder.items || [];

  // -----fulfillment numbers
  const totalOrdered = sumBy(items, (item) => item.orderedQuantity);
  const totalReceived = sumBy(items, (item) => item.receivedQuantity);
  const fulfillment = totalOrdered ? (totalReceived / totalOrdered) * 100 : 0;
  const units = [
    ...new Set(items.map((item) => item.itemId?.unit).filter(Boolean)),
  ];
  // ----one unit shows its name (CFT), mixed units show "units"
  const unitLabel = units.length === 1 ? units[0] : "units";

  // -----what the user can do now (edit and approve only before approval)
  const canEdit = ["DRAFT", "PENDING"].includes(status);
  const canApprove = ["DRAFT", "PENDING"].includes(status);
  const canCancel = !["RECEIVED", "CANCELLED"].includes(status);

  // -----expected date passed while the po is still running
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const isOverdue =
    purchaseOrder.expectedDate &&
    openStatuses.includes(status) &&
    new Date(purchaseOrder.expectedDate) < today;

  // -----items not fully received yet (only after approval)
  const pendingItems = ["APPROVED", "PARTIALLY_RECEIVED"].includes(status)
    ? items.filter(
        (item) => (item.orderedQuantity || 0) - (item.receivedQuantity || 0) > 0,
      )
    : [];

  // -----lifecycle steps
  const states = stepStates[status] || stepStates.DRAFT;
  const steps = [
    {
      title: "Draft Generated",
      sub: `${formatDate(purchaseOrder.createdAt)} · ${timeOf(purchaseOrder.createdAt)}`,
      note: purchaseOrder.createdBy?.name
        ? `By ${purchaseOrder.createdBy.name}`
        : "ERP requisition",
    },
    {
      title: "Financial Approval",
      sub:
        states[1] === "done"
          ? "Approved"
          : states[1] === "cancelled"
            ? "Cancelled"
            : "Waiting for owner / manager",
      note: states[1] === "current" ? "Approve to start receiving" : "",
    },
    {
      title: "Partially Received",
      sub: `${goodsReceipts.length} GRN logged (${formatNumber(totalReceived, 2)} ${unitLabel})`,
      note:
        status === "APPROVED" && goodsReceipts.length === 0
          ? "Waiting for the first delivery"
          : "",
    },
    {
      title: "Fully Received",
      sub:
        states[3] === "done"
          ? "All items received"
          : purchaseOrder.expectedDate
            ? `Expected ${formatDate(purchaseOrder.expectedDate)}`
            : "No expected date",
      note: "",
    },
  ];

  return (
    <DashboardShell>
      {/* ------back link, po number, actions */}
      <div>
        <BackLink />
        <div className="mt-2 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6b5d52]">
              Procurement · Purchase Order
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-3">
              <h1 className="font-mono text-2xl font-bold text-[#2a1a10] sm:text-3xl">
                {purchaseOrder.purchaseOrderNumber}
              </h1>
              <PoStatusBadge status={status} />
            </div>
            <p className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-[#6b5d52]">
              Issued to
              <Link
                to={`/suppliers/${supplier._id}`}
                className="font-serif font-bold text-[#2a1a10] hover:text-[#7a4a2a]"
              >
                {supplier.name || "Unknown supplier"}
              </Link>
              {supplier._id && (
                <span className="rounded bg-[#f6e9d9] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#7a4a2a]">
                  #{shortId(supplier._id)}
                </span>
              )}
            </p>
          </div>

          {/* ------edit, approve and cancel */}
          <div className="flex flex-wrap items-center gap-2">
            {canEdit && (
              <ActionButton
                variant="secondary"
                icon={Pencil}
                onClick={handleOpenEdit}
              >
                Edit PO
              </ActionButton>
            )}
            {canApprove && (
              <button
                type="button"
                onClick={handleApprove}
                disabled={approvePending}
                className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-md bg-[#3b2213] px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#4d2e1a] disabled:opacity-50"
              >
                <Check className="h-4 w-4" />
                {approvePending ? "Approving..." : "Approve PO"}
              </button>
            )}
            {canCancel && (
              <button
                type="button"
                onClick={() => setConfirmCancelOpen(true)}
                className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-md border border-red-200 bg-white px-3.5 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50"
              >
                <Ban className="h-4 w-4" />
                Cancel PO
              </button>
            )}
          </div>
        </div>

        {/* ------approve error */}
        {approveError && (
          <p className="mt-2 text-xs text-red-600">
            {approveError.response?.data?.message ||
              "Failed to approve purchase order."}
          </p>
        )}
      </div>

      {/* ------cancelled notice */}
      {status === "CANCELLED" && (
        <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <Ban className="mt-0.5 h-4 w-4 shrink-0" />
          This purchase order was cancelled. It can&apos;t be approved or
          received any more.
        </div>
      )}

      {/* ------consignment lifecycle */}
      <section className={cardClass}>
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f1ebe3] px-5 py-3.5">
          <h2 className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#2a1a10]">
            Consignment Lifecycle & Milestones
          </h2>
          <span
            className={`font-mono text-[10px] uppercase tracking-wider ${isOverdue ? "font-semibold text-red-600" : "text-[#8a7b6f]"}`}
          >
            Expected arrival:{" "}
            {purchaseOrder.expectedDate
              ? formatDate(purchaseOrder.expectedDate)
              : "not set"}
            {isOverdue && " (overdue)"}
          </span>
        </header>
        <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2 xl:grid-cols-4">
          {steps.map((step, index) => (
            <div
              key={step.title}
              className={`flex items-start gap-3 rounded-lg border p-3 ${stepStyle[states[index]]}`}
            >
              <StepIcon state={states[index]} />
              <div className="min-w-0">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#8a7b6f]">
                  Step {index + 1} ·{" "}
                  {states[index] === "current" ? "In progress" : states[index]}
                </p>
                <p className="font-serif text-sm font-bold text-[#2a1a10]">
                  {step.title}
                </p>
                <p className="text-[11px] text-[#6b5d52]">{step.sub}</p>
                {step.note && (
                  <p className="text-[11px] text-[#8a7b6f]">{step.note}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ------info cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <InfoCard label="Supplier Info" icon={Truck}>
          <Link
            to={`/suppliers/${supplier._id}`}
            className="font-serif text-base font-bold text-[#2a1a10] hover:text-[#7a4a2a]"
          >
            {supplier.name || "Unknown supplier"}
          </Link>
          <div className="mt-1.5 space-y-1 text-xs text-[#5a3e2b]">
            {supplier.phone && (
              <p className="flex items-center gap-1.5 font-mono">
                <Phone className="h-3 w-3 text-[#8a6a52]" />
                {supplier.phone}
              </p>
            )}
            {supplier.email && (
              <p className="flex items-center gap-1.5 truncate">
                <Mail className="h-3 w-3 shrink-0 text-[#8a6a52]" />
                {supplier.email}
              </p>
            )}
            {supplier.address && (
              <p className="flex items-start gap-1.5">
                <MapPin className="mt-0.5 h-3 w-3 shrink-0 text-[#8a6a52]" />
                {supplier.address}
              </p>
            )}
          </div>
        </InfoCard>

        <InfoCard label="Order Date" icon={CalendarDays}>
          <p className="font-serif text-xl font-bold text-[#2a1a10]">
            {formatDate(purchaseOrder.orderDate || purchaseOrder.createdAt)}
          </p>
          <p className="mt-1 font-mono text-[11px] text-[#8a7b6f]">
            Issued {timeOf(purchaseOrder.orderDate || purchaseOrder.createdAt)}
          </p>
        </InfoCard>

        <InfoCard label="Target Delivery" icon={Truck}>
          <p
            className={`font-serif text-xl font-bold ${isOverdue ? "text-red-600" : "text-[#7a4a2a]"}`}
          >
            {purchaseOrder.expectedDate
              ? formatDate(purchaseOrder.expectedDate)
              : "Not set"}
          </p>
          <p className="mt-1 text-[11px] text-[#8a7b6f]">
            {isOverdue
              ? "Expected date has passed"
              : "Expected delivery date"}
          </p>
        </InfoCard>

        <InfoCard label="Created By" icon={UserRound}>
          <p className="font-serif text-base font-bold text-[#2a1a10]">
            {purchaseOrder.createdBy?.name || "—"}
          </p>
          {purchaseOrder.createdBy?.email && (
            <p className="mt-1 truncate text-xs text-[#6b5d52]">
              {purchaseOrder.createdBy.email}
            </p>
          )}
        </InfoCard>

        <InfoCard label="Consignment Notes" icon={StickyNote}>
          <p className="line-clamp-4 text-xs text-[#5a3e2b]">
            {purchaseOrder.remarks || (
              <span className="text-[#a89888]">No notes added.</span>
            )}
          </p>
        </InfoCard>
      </div>

      {/* ------procured items and fulfillment */}
      <section className={cardClass}>
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f1ebe3] px-5 py-3.5">
          <div>
            <h2 className="flex items-center gap-2 font-serif text-base font-bold text-[#2a1a10]">
              <ClipboardList className="h-4 w-4 text-[#7a4a2a]" />
              Procured Items & Fulfillment Progress
            </h2>
            <p className="text-[11px] text-[#8a7b6f]">
              Ordered vs received quantity for every line item.
            </p>
          </div>
          <span className="rounded border border-[#e2d6c8] bg-[#f6f0e9] px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5a3e2b]">
            Overall: {formatNumber(totalReceived, 2)} /{" "}
            {formatNumber(totalOrdered, 2)} {unitLabel} (
            {formatPercent(fulfillment)})
          </span>
        </header>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-left text-sm">
            <TableHeader
              columns={[
                { label: "Item & SKU" },
                { label: "Species / Spec" },
                { label: "Ordered Qty", className: "text-right" },
                { label: "Received Qty", className: "text-right" },
                { label: "Fulfillment %", className: "w-44" },
                { label: "Unit Price", className: "text-right" },
                { label: "Line Total", className: "text-right" },
              ]}
            />
            <tbody className="divide-y divide-[#f1ebe3]">
              {items.map((line) => {
                const item = line.itemId || {};
                const wood = item.woodAttributes || {};
                const ordered = Number(line.orderedQuantity) || 0;
                const received = Number(line.receivedQuantity) || 0;
                const linePercent = ordered ? (received / ordered) * 100 : 0;
                const remaining = Math.max(0, ordered - received);
                return (
                  <tr key={line._id || item._id} className="align-top">
                    {/* ------item name and sku */}
                    <td className="px-5 py-3.5">
                      <p className="font-serif font-bold text-[#2a1a10]">
                        {item.name || "Item"}
                      </p>
                      <span className="mt-1 inline-block rounded border border-[#e2d6c8] bg-[#f6f0e9] px-1.5 py-0.5 font-mono text-[10px] text-[#5a3e2b]">
                        {item.sku || "—"}
                      </span>
                    </td>

                    {/* ------species and spec */}
                    <td className="px-5 py-3.5 text-xs text-[#5a3e2b]">
                      {wood.grade && <p>Grade {wood.grade}</p>}
                      {wood.species && (
                        <p className="italic text-[#6b5d52]">{wood.species}</p>
                      )}
                      {!wood.grade && !wood.species && (
                        <span className="text-[#a89888]">—</span>
                      )}
                    </td>

                    {/* ------quantities */}
                    <td className="px-5 py-3.5 text-right font-mono font-semibold text-[#2a1a10]">
                      {formatNumber(ordered, 2)}{" "}
                      <span className="text-[10px] font-normal text-[#8a7b6f]">
                        {item.unit}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono font-semibold text-emerald-700">
                      {formatNumber(received, 2)}{" "}
                      <span className="text-[10px] font-normal text-[#8a7b6f]">
                        {item.unit}
                      </span>
                    </td>

                    {/* ------fulfillment bar */}
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-between font-mono text-[10px] text-[#6b5d52]">
                        <span>{formatPercent(linePercent)}</span>
                        <span>
                          {remaining > 0
                            ? `${formatNumber(remaining, 2)} ${item.unit || ""} left`
                            : "Done"}
                        </span>
                      </div>
                      <div className="mt-1">
                        <ProgressBar
                          value={received}
                          max={ordered}
                          tone={remaining > 0 ? "brown" : "green"}
                        />
                      </div>
                    </td>

                    {/* ------price and total */}
                    <td className="px-5 py-3.5 text-right font-mono text-[#5a3e2b]">
                      {formatCurrency(line.unitPrice)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono font-semibold text-[#2a1a10]">
                      {formatCurrency(line.totalPrice ?? ordered * (line.unitPrice || 0))}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* ------totals */}
        <div className="flex flex-col gap-4 border-t border-[#f1ebe3] p-5 md:flex-row md:items-start md:justify-between">
          <p className="max-w-md text-[11px] text-[#8a7b6f]">
            Total is calculated by the backend from the line items (ordered
            quantity × unit price).
          </p>
          <div className="w-full max-w-sm space-y-2 rounded-lg border border-[#ece4da] bg-[#fbf8f4] p-4">
            <div className="flex items-center justify-between text-sm text-[#5a3e2b]">
              <span>
                Subtotal ({formatNumber(totalOrdered, 2)} {unitLabel})
              </span>
              <span className="font-mono font-semibold text-[#2a1a10]">
                {formatCurrency(purchaseOrder.totalAmount)}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-dashed border-[#e2d6c8] pt-2">
              <span className="font-serif text-base font-bold text-[#2a1a10]">
                Grand Total
              </span>
              <span className="font-serif text-xl font-bold text-[#2a1a10]">
                {formatCurrency(purchaseOrder.totalAmount)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ------related goods receipts */}
      <section className={cardClass}>
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f1ebe3] px-5 py-3.5">
          <div>
            <h2 className="flex items-center gap-2 font-serif text-base font-bold text-[#2a1a10]">
              <PackageCheck className="h-4 w-4 text-[#7a4a2a]" />
              Related Goods Receipts (GRNs)
            </h2>
            <p className="text-[11px] text-[#8a7b6f]">
              {goodsReceipts.length} receipt
              {goodsReceipts.length === 1 ? "" : "s"} registered against this
              purchase order
            </p>
          </div>
          {/* ----new grn: only design for now (goods receipt page is not built yet) */}
          <button
            type="button"
            className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-[#7a4a2a] hover:underline"
          >
            <Plus className="h-4 w-4" />
            New GRN for this PO
          </button>
        </header>

        <div className="space-y-3 p-5">
          {goodsReceiptsLoading ? (
            // -----loading skeleton
            <div className="h-16 animate-pulse rounded-lg bg-[#f6f0e9]" />
          ) : goodsReceiptsError ? (
            // -----api failed (only owner and manager can see grns)
            <p className="rounded-lg bg-[#fbf8f4] px-4 py-3 text-xs text-[#8a7b6f]">
              Goods receipts could not be loaded. Only owners and managers can
              see them.
            </p>
          ) : goodsReceipts.length === 0 ? (
            // -----no grn yet
            <EmptyState
              icon={PackageCheck}
              title="No goods received yet"
              text={
                canApprove
                  ? "Approve this purchase order before goods can be received."
                  : "Goods receipts for this order will appear here."
              }
            />
          ) : (
            goodsReceipts.map((grn) => {
              const firstItem = grn.items?.[0];
              return (
                <div
                  key={grn._id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#ece4da] bg-[#fbf8f4] px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="rounded border border-[#e2d6c8] bg-white px-1.5 py-0.5 font-mono text-xs font-semibold text-[#2a1a10]">
                      {grn.grnNumber}
                    </span>
                    <PoStatusBadge status={grn.status} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-serif text-sm font-bold text-[#2a1a10]">
                      {firstItem
                        ? `${formatNumber(firstItem.quantity, 2)} ${firstItem.itemId?.unit || ""} ${firstItem.itemId?.name || ""}`
                        : "No items"}
                      {grn.items?.length > 1 && (
                        <span className="font-sans text-xs font-normal text-[#8a7b6f]">
                          {" "}
                          +{grn.items.length - 1} more
                        </span>
                      )}
                    </p>
                    <p className="text-[11px] text-[#6b5d52]">
                      {formatDate(grn.receivedAt || grn.createdAt)}
                      {grn.createdBy?.name && ` · Received by ${grn.createdBy.name}`}
                      {grn.warehouseId?.name && ` · ${grn.warehouseId.name}`}
                    </p>
                  </div>
                  <span className="font-mono text-xs font-semibold text-[#2a1a10]">
                    {formatCurrency(grn.totalAmount)}
                  </span>
                </div>
              );
            })
          )}

          {/* ------pending delivery */}
          {pendingItems.length > 0 && (
            <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
              <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div className="text-xs text-amber-900">
                <p className="font-serif text-sm font-bold">
                  Pending consignment
                </p>
                <p className="mt-0.5">
                  Still to receive:{" "}
                  {pendingItems
                    .map(
                      (line) =>
                        `${formatNumber((line.orderedQuantity || 0) - (line.receivedQuantity || 0), 2)} ${line.itemId?.unit || ""} ${line.itemId?.name || ""}`,
                    )
                    .join(", ")}
                  {purchaseOrder.expectedDate &&
                    ` · expected by ${formatDate(purchaseOrder.expectedDate)}`}
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ------edit slide-over */}
      {editOpen && (
        <EditPurchaseOrderPanel
          orgId={orgId}
          purchaseOrder={purchaseOrder}
          isPending={updatePending}
          errorMessage={
            updateError
              ? updateError.response?.data?.message ||
                "Failed to update purchase order."
              : null
          }
          onSubmit={handleUpdate}
          onClose={handleCloseEdit}
        />
      )}

      {/* ------cancel confirm */}
      <ConfirmDialog
        open={confirmCancelOpen}
        title="Cancel this purchase order?"
        message={
          <>
            <b className="text-[#2a1a10]">{purchaseOrder.purchaseOrderNumber}</b>{" "}
            will be marked as cancelled. It can&apos;t be approved or received
            after this.
          </>
        }
        confirmLabel="Cancel PO"
        pendingLabel="Cancelling..."
        isPending={cancelPending}
        error={
          cancelError
            ? cancelError.response?.data?.message ||
              "Failed to cancel purchase order."
            : null
        }
        onConfirm={handleCancel}
        onCancel={handleCloseCancel}
      />
    </DashboardShell>
  );
};

export default PurchaseOrderDetailsPage;
