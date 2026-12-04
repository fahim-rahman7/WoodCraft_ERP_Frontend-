import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  CalendarCheck,
  ClipboardList,
  Layers,
  Mail,
  MapPin,
  PackageCheck,
  Pencil,
  Phone,
  Plus,
  Trash2,
  Truck,
  UserRound,
  Wallet,
} from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useTenant } from "../../../../context/TenantContext";
import {
  formatDate,
  shortId,
} from "../../../dashboard/components/dashboardTheme";
import {
  ActionButton,
  ConfirmDialog,
  DashboardShell,
  EmptyState,
  MetricCard,
  TableHeader,
} from "../../../dashboard/components/shared";
import SupplierFormPanel from "../components/SupplierFormPanel";
import {
  useDeleteSupplier,
  useSingleSupplier,
  useUpdateSupplier,
} from "../hooks/suppliers.hooks";

// -----design classes
const sectionClass =
  "rounded-xl border border-[#ece4da] bg-white shadow-[0_1px_2px_rgba(60,35,20,0.05)]";
const smallLabel =
  "font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8a7b6f]";

// -----tabs (only design for now, api will be connected later)
const tabs = [
  {
    key: "po",
    label: "Purchase Orders",
    icon: ClipboardList,
    columns: [
      { label: "PO Number" },
      { label: "Issue Date" },
      { label: "Items / Timber Spec" },
      { label: "Total Amount", className: "text-right" },
      { label: "Delivery Status" },
    ],
    emptyTitle: "Purchase orders will appear here",
  },
  {
    key: "grn",
    label: "Goods Receipts",
    icon: PackageCheck,
    columns: [
      { label: "GRN Number" },
      { label: "Received" },
      { label: "Warehouse" },
      { label: "Items" },
      { label: "Total Amount", className: "text-right" },
      { label: "Status" },
    ],
    emptyTitle: "Goods receipts will appear here",
  },
  {
    key: "batch",
    label: "Batches",
    icon: Layers,
    columns: [
      { label: "Batch Number" },
      { label: "Item" },
      { label: "Current / Initial Qty", className: "text-right" },
      { label: "Received" },
      { label: "Status" },
    ],
    emptyTitle: "Batches will appear here",
  },
];

// -----status pill (active = green dot, inactive = grey)
const StatusPill = ({ status }) => {
  const isActive = status === "ACTIVE";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
        isActive
          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
          : "border-slate-200 bg-slate-100 text-slate-500"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${isActive ? "bg-emerald-500" : "bg-slate-400"}`}
      />
      {status}
    </span>
  );
};

// -----back to supplier list link
const BackLink = () => {
  return (
    <Link
      to="/suppliers"
      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6b5d52] hover:text-[#2a1a10]"
    >
      <ArrowLeft className="h-3.5 w-3.5" />
      Back to Suppliers list
    </Link>
  );
};

const SupplierDetailsPage = () => {
  const { supplierId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // -----active org
  const { currentOrg } = useTenant();
  const orgId = currentOrg?._id;

  // -----page state
  const [activeTab, setActiveTab] = useState("po");
  const [editOpen, setEditOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  // ----true after delete, stops the details query while leaving the page
  const [deleted, setDeleted] = useState(false);

  // -----supplier details
  const {
    data: supplierData,
    isLoading: supplierLoading,
    error: supplierError,
  } = useSingleSupplier(orgId, deleted ? undefined : supplierId);
  const supplier = supplierData?.data;

  // -----tanstack query data destracture
  const {
    mutate: updateSupplier,
    isPending: updatePending,
    error: updateError,
    reset: updateReset,
  } = useUpdateSupplier();
  const {
    mutate: deleteSupplier,
    isPending: deletePending,
    error: deleteError,
    reset: deleteReset,
  } = useDeleteSupplier();

  // -----edit
  const handleOpenEdit = () => {
    updateReset();
    setEditOpen(true);
  };

  const handleUpdate = (values) => {
    updateSupplier(
      { orgId, supplierId, payload: values },
      { onSuccess: () => setEditOpen(false) },
    );
  };

  // -----delete
  const handleDelete = () => {
    deleteSupplier(
      { orgId, supplierId },
      {
        onSuccess: () => {
          setDeleted(true);
          navigate("/suppliers", { replace: true });
          // ----deleted supplier's cache is removed
          queryClient.removeQueries({
            queryKey: ["supplier", orgId, supplierId],
          });
        },
      },
    );
  };

  const handleCloseConfirm = () => {
    setConfirmOpen(false);
    deleteReset();
  };

  // -----loading skeleton
  if (supplierLoading || deleted) {
    return (
      <DashboardShell>
        <div className="animate-pulse space-y-4">
          <div className="h-3 w-32 rounded bg-[#efe7dd]" />
          <div className="h-9 w-2/5 rounded bg-[#efe7dd]" />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[0, 1, 2].map((n) => (
              <div key={n} className="h-28 rounded-xl bg-white" />
            ))}
          </div>
          <div className="h-40 rounded-xl bg-white" />
        </div>
      </DashboardShell>
    );
  }

  // -----not found or api failed
  if (supplierError || !supplier) {
    const statusCode = supplierError?.response?.status;
    const notFound = statusCode === 404 || statusCode === 400;
    return (
      <DashboardShell>
        <BackLink />
        <EmptyState
          icon={Truck}
          title={notFound ? "Supplier not found" : "Failed to load supplier"}
          text={
            notFound
              ? "It may have been deleted or the link is wrong."
              : "Please try again in a moment."
          }
        />
      </DashboardShell>
    );
  }

  const currentTab = tabs.find((tab) => tab.key === activeTab);

  return (
    <DashboardShell>
      {/* ------back link, name, buttons */}
      <div>
        <BackLink />
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="font-serif text-3xl font-bold leading-tight text-[#2a1a10] sm:text-4xl">
            {supplier.name}
          </h1>
          <span className="rounded bg-[#f6e9d9] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#7a4a2a]">
            #{shortId(supplier._id)}
          </span>
          <StatusPill status={supplier.status} />
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <ActionButton
            variant="secondary"
            icon={Pencil}
            onClick={handleOpenEdit}
          >
            Edit Supplier
          </ActionButton>
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-md border border-red-200 bg-white px-3.5 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
          {/* ----create po opens the create page with this supplier selected (only active supplier) */}
          <button
            type="button"
            onClick={() =>
              navigate(`/purchase-orders/new?supplierId=${supplier._id}`)
            }
            disabled={supplier.status !== "ACTIVE"}
            className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-md bg-[#3b2213] px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#4d2e1a] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus className="h-4 w-4" />
            Create Purchase Order
          </button>
        </div>
        {supplier.status !== "ACTIVE" && (
          <p className="mt-2 text-xs text-[#8a7b6f]">
            Inactive suppliers can&apos;t get new purchase orders. Make this
            supplier active to create one.
          </p>
        )}
      </div>

      {/* ------summary cards (only design for now) */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <MetricCard
          label="Total Purchased"
          icon={Wallet}
          value="—"
          sub="Total purchase orders will show here"
        />
        <MetricCard
          label="Open Purchase Orders"
          icon={ClipboardList}
          value="—"
          sub="Active POs in the pipeline"
        />
        <MetricCard
          label="Last Delivery Date"
          icon={CalendarCheck}
          value="—"
          sub="Latest goods receipt from this supplier"
        />
      </div>

      {/* ------profile and contact */}
      <section className={sectionClass}>
        <header className="flex items-center justify-between border-b border-[#f1ebe3] px-5 py-3.5">
          <h2 className="flex items-center gap-2 font-serif text-base font-bold text-[#2a1a10]">
            <UserRound className="h-4 w-4 text-[#7a4a2a]" />
            Supplier Profile & Contact
          </h2>
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#8a7b6f]">
            Last updated {formatDate(supplier.updatedAt)}
          </span>
        </header>
        <div className="grid grid-cols-1 gap-6 p-5 md:grid-cols-3">
          {/* ------contact */}
          <div>
            <p className={smallLabel}>Contact</p>
            <p className="mt-2 flex items-center gap-2 font-mono text-sm font-semibold text-[#2a1a10]">
              <Phone className="h-3.5 w-3.5 text-[#8a6a52]" />
              {supplier.phone || "—"}
            </p>
            <p className="mt-1.5 flex items-center gap-2 text-sm text-[#5a3e2b]">
              <Mail className="h-3.5 w-3.5 text-[#8a6a52]" />
              {supplier.email || (
                <span className="text-[#a89888]">No email</span>
              )}
            </p>
          </div>

          {/* ------address */}
          <div>
            <p className={smallLabel}>Factory / Office Address</p>
            <p className="mt-2 flex items-start gap-2 text-sm text-[#2a1a10]">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8a6a52]" />
              {supplier.address || (
                <span className="text-[#a89888]">No address</span>
              )}
            </p>
          </div>

          {/* ------account */}
          <div>
            <p className={smallLabel}>Account</p>
            <div className="mt-2 space-y-1.5 text-sm text-[#5a3e2b]">
              <p className="flex items-center gap-2">
                Status: <StatusPill status={supplier.status} />
              </p>
              <p>
                Supplier since{" "}
                <b className="text-[#2a1a10]">
                  {formatDate(supplier.createdAt)}
                </b>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ------tabs (only design for now) */}
      <section className={sectionClass}>
        <div className="flex gap-6 overflow-x-auto border-b border-[#f1ebe3] px-5">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`-mb-px inline-flex cursor-pointer items-center gap-2 whitespace-nowrap border-b-2 py-3.5 font-serif text-sm font-bold transition-colors ${
                activeTab === tab.key
                  ? "border-[#3b2213] text-[#2a1a10]"
                  : "border-transparent text-[#8a7b6f] hover:text-[#2a1a10]"
              }`}
            >
              {tab.label}
              <span
                className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                  activeTab === tab.key
                    ? "bg-[#3b2213] text-white"
                    : "bg-[#f1ebe3] text-[#6b5d52]"
                }`}
              >
                —
              </span>
            </button>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <TableHeader columns={currentTab.columns} />
          </table>
        </div>
        <div className="p-5">
          <EmptyState
            icon={currentTab.icon}
            title={currentTab.emptyTitle}
            text="This section will be connected to live data soon."
          />
        </div>
      </section>

      {/* ------edit slide-over */}
      {editOpen && (
        <SupplierFormPanel
          title="Edit Supplier"
          description={`Update ${supplier.name}'s contact details and status.`}
          initialValues={{
            name: supplier.name || "",
            phone: supplier.phone || "",
            email: supplier.email || "",
            address: supplier.address || "",
            status: supplier.status || "ACTIVE",
          }}
          submitLabel="Save Changes"
          isPending={updatePending}
          errorMessage={
            updateError
              ? updateError.response?.data?.message ||
                "Failed to update supplier. Please try again."
              : ""
          }
          onSubmit={handleUpdate}
          onClose={() => setEditOpen(false)}
        />
      )}

      {/* ------delete confirm */}
      <ConfirmDialog
        open={confirmOpen}
        title="Delete this supplier?"
        message={
          <>
            <b className="text-[#2a1a10]">{supplier.name}</b> will be
            permanently removed from this workspace. This can&apos;t be undone.
          </>
        }
        isPending={deletePending}
        error={
          deleteError
            ? deleteError.response?.data?.message || "Failed to delete supplier."
            : null
        }
        onConfirm={handleDelete}
        onCancel={handleCloseConfirm}
      />
    </DashboardShell>
  );
};

export default SupplierDetailsPage;
