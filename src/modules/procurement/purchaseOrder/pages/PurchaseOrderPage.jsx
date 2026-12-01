import {
  ChevronDown,
  CircleCheck,
  ClipboardList,
  Clock,
  Download,
  FilterX,
  PackageOpen,
  Plus,
  Search,
  TriangleAlert,
  Truck,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTenant } from "../../../../context/TenantContext";
import {
  formatCurrency,
  formatDate,
  formatNumber,
  humanize,
} from "../../../dashboard/components/dashboardTheme";
import {
  ActionButton,
  DashboardShell,
  EmptyState,
  MetricCard,
  PageHeader,
  TableHeader,
} from "../../../dashboard/components/shared";
import { usePurchaseOrders } from "../hooks/purchaseOrder.hooks";

// -----design classes
const selectClass =
  "w-full cursor-pointer appearance-none rounded-md border border-[#e2d6c8] bg-white py-2 pl-3 pr-8 text-xs font-medium text-[#2a1a10] focus:outline-none focus:ring-2 focus:ring-[#7a4a2a]";
const searchClass =
  "w-full rounded-md border border-[#e2d6c8] bg-[#fdfbf8] py-2 pl-9 pr-3 text-sm text-[#2a1a10] placeholder:text-[#a89888] focus:border-transparent focus:outline-none focus:ring-2 focus:ring-[#7a4a2a]";

// -----po statuses that are still running
const openStatuses = ["DRAFT", "PENDING", "APPROVED", "PARTIALLY_RECEIVED"];

// -----all statuses for the filter
const allStatuses = [
  "DRAFT",
  "PENDING",
  "APPROVED",
  "PARTIALLY_RECEIVED",
  "RECEIVED",
  "CANCELLED",
];

// -----status badge colors
const statusStyle = {
  DRAFT: "border-[#e2d6c8] bg-[#f6f0e9] text-[#5a3e2b]",
  PENDING: "border-amber-200 bg-amber-50 text-amber-700",
  APPROVED: "border-sky-200 bg-sky-50 text-sky-700",
  PARTIALLY_RECEIVED: "border-orange-200 bg-orange-50 text-orange-700",
  RECEIVED: "border-emerald-200 bg-emerald-50 text-emerald-700",
  CANCELLED: "border-red-200 bg-red-50 text-red-700",
};

// -----order date (old orders may only have createdAt)
const orderDateOf = (po) => po.orderDate || po.createdAt;

// -----running po whose expected date is already passed
const isOverdue = (po) => {
  if (!po.expectedDate || !openStatuses.includes(po.status)) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(po.expectedDate) < today;
};

// -----date is inside the selected period (ALL / MONTH / 30D)
const inPeriod = (date, period) => {
  if (period === "ALL") return true;
  if (!date) return false;

  const value = new Date(date);
  const now = new Date();
  if (period === "MONTH") {
    return (
      value.getFullYear() === now.getFullYear() &&
      value.getMonth() === now.getMonth()
    );
  }
  if (period === "30D") return now - value <= 30 * 24 * 60 * 60 * 1000;
  return true;
};

// -----sum of one field in a list
const sumBy = (list, pick) =>
  list.reduce((total, item) => total + (Number(pick(item)) || 0), 0);

// -----status badge
const StatusBadge = ({ status }) => {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
        statusStyle[status] || statusStyle.DRAFT
      }`}
    >
      {humanize(status)}
    </span>
  );
};

// -----select box with a chevron icon
const FilterSelect = ({ value, onChange, children, className = "w-40" }) => {
  return (
    <div className={`relative ${className}`}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={selectClass}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a6a52]" />
    </div>
  );
};

const PurchaseOrderPage = () => {
  const navigate = useNavigate();

  // -----active org
  const { currentOrg } = useTenant();

  // -----purchase order list
  const {
    data: purchaseOrdersData,
    isLoading: purchaseOrdersLoading,
    isError: purchaseOrdersError,
  } = usePurchaseOrders(currentOrg?._id);
  const purchaseOrders = purchaseOrdersData?.data ?? [];

  // -----search and filters
  const [search, setSearch] = useState("");
  const [supplier, setSupplier] = useState("ALL");
  const [status, setStatus] = useState("ALL");
  const [period, setPeriod] = useState("ALL");

  // -----summary numbers
  const billableOrders = purchaseOrders.filter(
    (po) => po.status !== "CANCELLED",
  );
  const approvedOrders = purchaseOrders.filter(
    (po) => po.status === "APPROVED",
  );
  const partialOrders = purchaseOrders.filter(
    (po) => po.status === "PARTIALLY_RECEIVED",
  );
  const receivedOrders = purchaseOrders.filter(
    (po) => po.status === "RECEIVED",
  );
  const overdueCount = purchaseOrders.filter(isOverdue).length;

  // ----received quantity / ordered quantity of partially received orders
  const partialItems = partialOrders.flatMap((po) => po.items || []);
  const orderedQty = sumBy(partialItems, (item) => item.orderedQuantity);
  const fulfilmentRate = orderedQty
    ? (sumBy(partialItems, (item) => item.receivedQuantity) / orderedQty) * 100
    : 0;

  // -----supplier options from the loaded orders
  const supplierOptions = Object.values(
    purchaseOrders.reduce((acc, po) => {
      const id = po.supplierId?._id || po.supplierId;
      if (id && !acc[id]) {
        acc[id] = { id, name: po.supplierId?.name || "Unknown supplier" };
      }
      return acc;
    }, {}),
  ).sort((a, b) => a.name.localeCompare(b.name));

  // -----filtered list (search runs on the loaded list)
  const searchText = search.trim().toLowerCase();
  const filteredOrders = purchaseOrders.filter((po) => {
    const supplierId = po.supplierId?._id || po.supplierId;
    const searchFields = [
      po.purchaseOrderNumber,
      po.supplierId?.name,
      ...(po.items || []).flatMap((item) => [
        item.itemId?.name,
        item.itemId?.sku,
      ]),
    ];
    return (
      (supplier === "ALL" || supplierId === supplier) &&
      (status === "ALL" || po.status === status) &&
      inPeriod(orderDateOf(po), period) &&
      (!searchText ||
        searchFields.some((value) => value?.toLowerCase().includes(searchText)))
    );
  });
  const hasFilters =
    searchText !== "" ||
    supplier !== "ALL" ||
    status !== "ALL" ||
    period !== "ALL";

  const handleClearFilters = () => {
    setSearch("");
    setSupplier("ALL");
    setStatus("ALL");
    setPeriod("ALL");
  };

  return (
    <DashboardShell>
      {/* ------page header */}
      <PageHeader
        eyebrow="Procurement · Purchase Orders"
        tag="Procurement"
        title="Purchase Orders"
        subtitle={`Track timber, hardware and consumable orders across sawmills and wharves for ${currentOrg?.name || "your workspace"}.`}
        actions={
          <>
            {/* ----export: only design for now */}
            <ActionButton variant="secondary" icon={Download}>
              Export
            </ActionButton>
            <ActionButton
              icon={Plus}
              onClick={() => navigate("/purchase-orders/new")}
            >
              New Purchase Order
            </ActionButton>
          </>
        }
      />

      {/* ------summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Total POs"
          icon={ClipboardList}
          value={purchaseOrders.length}
          unit="Orders"
          sub={
            <b className="text-[#2a1a10]">
              {formatCurrency(sumBy(billableOrders, (po) => po.totalAmount))}
            </b>
          }
        />
        <MetricCard
          label="Awaiting Delivery"
          icon={Truck}
          value={approvedOrders.length}
          unit="POs"
          sub={
            overdueCount > 0 ? (
              <span className="text-red-600">
                {overdueCount} open{" "}
                {overdueCount === 1 ? "PO is" : "POs are"} past expected date
              </span>
            ) : (
              "Approved, waiting for goods receipt"
            )
          }
        />
        <MetricCard
          label="Partially Received"
          icon={PackageOpen}
          value={partialOrders.length}
          unit="POs"
          sub={`Fulfilment rate: ${formatNumber(fulfilmentRate, 0)}%`}
          progress={fulfilmentRate}
        />
        <MetricCard
          label="Completed"
          icon={CircleCheck}
          value={receivedOrders.length}
          unit="POs"
          sub={`${formatCurrency(sumBy(receivedOrders, (po) => po.totalAmount))} settled`}
        />
      </div>

      {/* ------purchase order list */}
      <section className="rounded-xl border border-[#ece4da] bg-white shadow-[0_1px_2px_rgba(60,35,20,0.05)]">
        {/* ------search and filters */}
        <div className="flex flex-col gap-3 border-b border-[#f1ebe3] p-4 xl:flex-row xl:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a89888]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by PO number, supplier, item or SKU"
              className={searchClass}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <FilterSelect
              value={supplier}
              onChange={setSupplier}
              className="w-44"
            >
              <option value="ALL">All Suppliers</option>
              {supplierOptions.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </FilterSelect>
            <FilterSelect value={status} onChange={setStatus}>
              <option value="ALL">All Statuses</option>
              {allStatuses.map((item) => (
                <option key={item} value={item}>
                  {humanize(item)}
                </option>
              ))}
            </FilterSelect>
            <FilterSelect value={period} onChange={setPeriod} className="w-36">
              <option value="ALL">All Time</option>
              <option value="MONTH">This Month</option>
              <option value="30D">Last 30 Days</option>
            </FilterSelect>
            <button
              type="button"
              onClick={handleClearFilters}
              disabled={!hasFilters}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#e2d6c8] bg-white px-3 py-2 text-xs font-semibold text-[#3b2213] transition-colors hover:bg-[#f6f0e9] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <FilterX className="h-3.5 w-3.5" />
              Clear
            </button>
          </div>
        </div>

        {purchaseOrdersLoading ? (
          // -----loading skeleton
          <div className="divide-y divide-[#f1ebe3]">
            {[0, 1, 2, 3].map((n) => (
              <div
                key={n}
                className="flex animate-pulse items-center gap-6 px-5 py-4"
              >
                <div className="h-4 w-28 rounded bg-[#efe7dd]" />
                <div className="h-4 flex-1 rounded bg-[#f3ede6]" />
                <div className="h-4 w-24 rounded bg-[#efe7dd]" />
                <div className="h-5 w-20 rounded bg-[#f3ede6]" />
              </div>
            ))}
          </div>
        ) : purchaseOrdersError ? (
          // -----api failed
          <div className="p-5">
            <div className="flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 p-6 text-sm text-red-700">
              <TriangleAlert className="h-4 w-4" />
              Failed to load purchase orders.
            </div>
          </div>
        ) : purchaseOrders.length === 0 ? (
          // -----no po yet
          <div className="p-5">
            <EmptyState
              icon={ClipboardList}
              title="No purchase orders yet"
              text="Purchase orders created for this workspace will appear here."
            />
          </div>
        ) : filteredOrders.length === 0 ? (
          // -----search found nothing
          <div className="p-5">
            <EmptyState
              icon={Search}
              title="No purchase orders match your filters"
              text="Try another search or clear the filters."
            />
          </div>
        ) : (
          <>
            <p className="px-5 pt-3 font-mono text-[11px] text-[#8a7b6f]">
              Showing <b className="text-[#2a1a10]">{filteredOrders.length}</b>{" "}
              of <b className="text-[#2a1a10]">{purchaseOrders.length}</b>{" "}
              purchase orders · Newest first
            </p>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[960px] text-left text-sm">
                <TableHeader
                  columns={[
                    { label: "PO Number" },
                    { label: "Supplier" },
                    { label: "Order Date" },
                    { label: "Expected Date" },
                    { label: "Consignment Items" },
                    { label: "Total (৳)", className: "text-right" },
                    { label: "Status" },
                  ]}
                />
                <tbody className="divide-y divide-[#f1ebe3]">
                  {filteredOrders.map((po) => {
                    const isCancelled = po.status === "CANCELLED";
                    const overdue = isOverdue(po);
                    const items = po.items || [];
                    const firstItem = items[0];
                    return (
                      <tr
                        key={po._id}
                        className={`align-top transition-colors hover:bg-[#fbf8f4] ${isCancelled ? "opacity-60" : ""}`}
                      >
                        {/* ------po number */}
                        <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[#2a1a10]">
                          {po.purchaseOrderNumber}
                        </td>

                        {/* ------supplier */}
                        <td className="px-5 py-3.5">
                          <p className="font-serif font-bold text-[#2a1a10]">
                            {po.supplierId?.name || "Unknown supplier"}
                          </p>
                          {po.supplierId?.phone && (
                            <p className="font-mono text-[11px] text-[#8a7b6f]">
                              {po.supplierId.phone}
                            </p>
                          )}
                        </td>

                        {/* ------order date */}
                        <td className="px-5 py-3.5 font-mono text-xs text-[#5a3e2b]">
                          {formatDate(orderDateOf(po))}
                        </td>

                        {/* ------expected date (red when overdue) */}
                        <td className="px-5 py-3.5 font-mono text-xs">
                          {po.expectedDate ? (
                            <span
                              className={`inline-flex items-center gap-1 ${
                                isCancelled
                                  ? "text-[#a89888] line-through"
                                  : overdue
                                    ? "font-semibold text-red-600"
                                    : "text-[#5a3e2b]"
                              }`}
                            >
                              {overdue && <Clock className="h-3.5 w-3.5" />}
                              {formatDate(po.expectedDate)}
                            </span>
                          ) : (
                            <span className="text-[#a89888]">—</span>
                          )}
                        </td>

                        {/* ------items */}
                        <td className="px-5 py-3.5">
                          {firstItem ? (
                            <div className="flex items-start gap-2">
                              <span className="shrink-0 rounded border border-[#e2d6c8] bg-[#f6f0e9] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#5a3e2b]">
                                {items.length}{" "}
                                {items.length === 1 ? "Item" : "Items"}
                              </span>
                              <div className="min-w-0">
                                <p className="font-mono text-xs text-[#2a1a10]">
                                  {formatNumber(firstItem.orderedQuantity, 2)}{" "}
                                  {firstItem.itemId?.unit || ""}
                                  <span className="font-sans text-[#6b5d52]">
                                    {" "}
                                    · {firstItem.itemId?.name || "Item"}
                                  </span>
                                </p>
                                {items.length > 1 && (
                                  <p className="text-[11px] text-[#8a7b6f]">
                                    +{items.length - 1} more
                                  </p>
                                )}
                              </div>
                            </div>
                          ) : (
                            <span className="text-[#a89888]">—</span>
                          )}
                        </td>

                        {/* ------total */}
                        <td
                          className={`px-5 py-3.5 text-right font-mono text-sm font-semibold ${
                            isCancelled
                              ? "text-[#a89888] line-through"
                              : "text-[#2a1a10]"
                          }`}
                        >
                          {formatCurrency(po.totalAmount)}
                        </td>

                        {/* ------status */}
                        <td className="px-5 py-3.5">
                          <StatusBadge status={po.status} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </DashboardShell>
  );
};

export default PurchaseOrderPage;
