import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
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
} from 'lucide-react';
import { useTenant } from '../../../../context/TenantContext';
import { useDeleteSupplier, useSupplier, useUpdateSupplier } from '../hooks/suppliers.hooks';
import { SupplierFormPanel } from '../components/SupplierFormPanel';
import {
  ActionButton,
  ConfirmDialog,
  DashboardShell,
  EmptyState,
  MetricCard,
  TableHeader,
} from '../../../dashboard/components/shared';
import { formatDate, shortId } from '../../../dashboard/components/dashboardTheme';

const StatusPill = ({ status }) => {
  const active = status === 'ACTIVE';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
        active ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-slate-200 bg-slate-100 text-slate-500'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-emerald-500' : 'bg-slate-400'}`} />
      {status}
    </span>
  );
};

// Tabs are design-only for now — their API will be connected later.
const TABS = [
  {
    key: 'po',
    label: 'Purchase Orders',
    icon: ClipboardList,
    columns: [
      { label: 'PO Number' },
      { label: 'Issue Date' },
      { label: 'Items / Timber Spec' },
      { label: 'Total Amount', className: 'text-right' },
      { label: 'Delivery Status' },
    ],
    emptyTitle: 'Purchase orders will appear here',
  },
  {
    key: 'grn',
    label: 'Goods Receipts',
    icon: PackageCheck,
    columns: [
      { label: 'GRN Number' },
      { label: 'Received' },
      { label: 'Warehouse' },
      { label: 'Items' },
      { label: 'Total Amount', className: 'text-right' },
      { label: 'Status' },
    ],
    emptyTitle: 'Goods receipts will appear here',
  },
  {
    key: 'batch',
    label: 'Batches',
    icon: Layers,
    columns: [
      { label: 'Batch Number' },
      { label: 'Item' },
      { label: 'Current / Initial Qty', className: 'text-right' },
      { label: 'Received' },
      { label: 'Status' },
    ],
    emptyTitle: 'Batches will appear here',
  },
];

export const SupplierDetailsPage = () => {
  const { supplierId } = useParams();
  const navigate = useNavigate();
  const { currentOrg } = useTenant();
  const orgId = currentOrg?._id;

  const [tab, setTab] = useState('po');
  const [editOpen, setEditOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  // After a successful delete, stop the details query while we leave the page
  const [deleted, setDeleted] = useState(false);

  const supplierQuery = useSupplier(orgId, deleted ? undefined : supplierId);
  const updateMutation = useUpdateSupplier();
  const deleteMutation = useDeleteSupplier({
    onDeleted: () => {
      setDeleted(true);
      navigate('/suppliers', { replace: true });
    },
  });

  const supplier = supplierQuery.data;

  // ---------- Edit ----------
  const openEdit = () => {
    updateMutation.reset();
    setEditOpen(true);
  };

  const saveEdit = (values) =>
    updateMutation.mutate({ orgId, supplierId, data: values }, { onSuccess: () => setEditOpen(false) });

  // ---------- Delete ----------
  const confirmDelete = () => deleteMutation.mutate({ orgId, supplierId });

  const closeConfirm = () => {
    setConfirmOpen(false);
    deleteMutation.reset();
  };

  // ---------- Supplier loading / not found ----------
  if (supplierQuery.isPending) {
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

  if (supplierQuery.isError || !supplier) {
    const status = supplierQuery.error?.response?.status;
    const notFound = status === 404 || status === 400;
    return (
      <DashboardShell>
        <Link
          to="/suppliers"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6b5d52] hover:text-[#2a1a10]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Suppliers list
        </Link>
        <EmptyState
          icon={Truck}
          title={notFound ? 'Supplier not found' : 'Failed to load supplier'}
          text={notFound ? 'It may have been deleted or the link is wrong.' : 'Please try again in a moment.'}
        />
      </DashboardShell>
    );
  }

  const activeTab = TABS.find((t) => t.key === tab);

  return (
    <DashboardShell>
      {/* Header */}
      <div>
        <Link
          to="/suppliers"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6b5d52] hover:text-[#2a1a10]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Suppliers list
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="font-serif text-3xl font-bold leading-tight text-[#2a1a10] sm:text-4xl">{supplier.name}</h1>
          <span className="rounded bg-[#f6e9d9] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#7a4a2a]">
            #{shortId(supplier._id)}
          </span>
          <StatusPill status={supplier.status} />
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <ActionButton variant="secondary" icon={Pencil} onClick={openEdit}>
            Edit Supplier
          </ActionButton>
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-md border border-red-200 bg-white px-3.5 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
          {/* Create PO: শুধু ডিজাইন, API পরে যুক্ত হবে */}
          <ActionButton icon={Plus}>Create Purchase Order</ActionButton>
        </div>
      </div>

      {/* Summary cards — design only, API later */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <MetricCard label="Total Purchased" icon={Wallet} value="—" sub="Total purchase orders will show here" />
        <MetricCard label="Open Purchase Orders" icon={ClipboardList} value="—" sub="Active POs in the pipeline" />
        <MetricCard label="Last Delivery Date" icon={CalendarCheck} value="—" sub="Latest goods receipt from this supplier" />
      </div>

      {/* Profile */}
      <section className="rounded-xl border border-[#ece4da] bg-white shadow-[0_1px_2px_rgba(60,35,20,0.05)]">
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
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8a7b6f]">Contact</p>
            <p className="mt-2 flex items-center gap-2 font-mono text-sm font-semibold text-[#2a1a10]">
              <Phone className="h-3.5 w-3.5 text-[#8a6a52]" />
              {supplier.phone || '—'}
            </p>
            <p className="mt-1.5 flex items-center gap-2 text-sm text-[#5a3e2b]">
              <Mail className="h-3.5 w-3.5 text-[#8a6a52]" />
              {supplier.email || <span className="text-[#a89888]">No email</span>}
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8a7b6f]">
              Factory / Office Address
            </p>
            <p className="mt-2 flex items-start gap-2 text-sm text-[#2a1a10]">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8a6a52]" />
              {supplier.address || <span className="text-[#a89888]">No address</span>}
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8a7b6f]">Account</p>
            <div className="mt-2 space-y-1.5 text-sm text-[#5a3e2b]">
              <p className="flex items-center gap-2">
                Status: <StatusPill status={supplier.status} />
              </p>
              <p>
                Supplier since <b className="text-[#2a1a10]">{formatDate(supplier.createdAt)}</b>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Tabs — design only, API later */}
      <section className="rounded-xl border border-[#ece4da] bg-white shadow-[0_1px_2px_rgba(60,35,20,0.05)]">
        <div className="flex gap-6 overflow-x-auto border-b border-[#f1ebe3] px-5">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`-mb-px inline-flex items-center gap-2 whitespace-nowrap border-b-2 py-3.5 font-serif text-sm font-bold transition-colors cursor-pointer ${
                tab === t.key
                  ? 'border-[#3b2213] text-[#2a1a10]'
                  : 'border-transparent text-[#8a7b6f] hover:text-[#2a1a10]'
              }`}
            >
              {t.label}
              <span
                className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                  tab === t.key ? 'bg-[#3b2213] text-white' : 'bg-[#f1ebe3] text-[#6b5d52]'
                }`}
              >
                —
              </span>
            </button>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <TableHeader columns={activeTab.columns} />
          </table>
        </div>
        <div className="p-5">
          <EmptyState
            icon={activeTab.icon}
            title={activeTab.emptyTitle}
            text="This section will be connected to live data soon."
          />
        </div>
      </section>

      {/* Edit slide-over */}
      {editOpen && (
        <SupplierFormPanel
          title="Edit Supplier"
          description={`Update ${supplier.name}'s contact details and status.`}
          initialValues={{
            name: supplier.name || '',
            phone: supplier.phone || '',
            email: supplier.email || '',
            address: supplier.address || '',
            status: supplier.status || 'ACTIVE',
          }}
          submitLabel="Save Changes"
          isPending={updateMutation.isPending}
          errorMessage={
            updateMutation.error
              ? updateMutation.error.response?.data?.message || 'Failed to update supplier. Please try again.'
              : ''
          }
          onSubmit={saveEdit}
          onClose={() => setEditOpen(false)}
        />
      )}

      {/* Delete confirmation */}
      <ConfirmDialog
        open={confirmOpen}
        title="Delete this supplier?"
        message={
          <>
            <b className="text-[#2a1a10]">{supplier.name}</b> will be permanently removed from this workspace. This
            can&apos;t be undone.
          </>
        }
        isPending={deleteMutation.isPending}
        error={
          deleteMutation.error ? deleteMutation.error.response?.data?.message || 'Failed to delete supplier.' : null
        }
        onConfirm={confirmDelete}
        onCancel={closeConfirm}
      />
    </DashboardShell>
  );
};
