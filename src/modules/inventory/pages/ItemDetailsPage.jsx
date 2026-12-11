import {
  ArrowLeft,
  Check,
  ClipboardList,
  Copy,
  Package,
  Ruler,
} from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTenant } from "../../../context/TenantContext";
import {
  formatDate,
  shortId,
} from "../../dashboard/components/dashboardTheme";
import {
  Badge,
  DashboardShell,
  EmptyState,
} from "../../dashboard/components/shared";
import ItemTypeBadge from "../components/ItemTypeBadge";
import { itemTypeStyle } from "../components/itemTypeStyle";
import { useSingleItem } from "../hooks/items.hooks";

// -----design classes
const cardClass =
  "rounded-xl border border-[#ece4da] bg-white shadow-[0_1px_2px_rgba(60,35,20,0.05)]";
const smallLabel =
  "font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8a7b6f]";
const cardTitle =
  "flex items-center gap-2 font-serif text-base font-bold text-[#2a1a10]";

// -----value came from the backend (null, undefined and "" = not sent)
const hasValue = (value) => value != null && value !== "";

// -----date with time (08 Dec 2026 · 14:32)
const dateTimeOf = (value) =>
  `${formatDate(value)} · ${new Date(value).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  })}`;

// -----back to the item list
const BackLink = () => {
  return (
    <Link
      to="/items"
      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6b5d52] hover:text-[#2a1a10]"
    >
      <ArrowLeft className="h-3.5 w-3.5" />
      Back to Items
    </Link>
  );
};

// -----one label / value block in the wood card
const SpecField = ({ label, value }) => {
  return (
    <div>
      <p className={smallLabel}>{label}</p>
      <p className="mt-1 font-serif text-sm font-bold text-[#2a1a10]">{value}</p>
    </div>
  );
};

// -----one row in the catalog details card
const DetailRow = ({ label, children }) => {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3">
      <dt className="text-xs text-[#6b5d52]">{label}</dt>
      <dd className="text-right text-xs font-semibold text-[#2a1a10]">{children}</dd>
    </div>
  );
};

const ItemDetailsPage = () => {
  const { itemId } = useParams();
  const { currentOrg } = useTenant();
  const orgId = currentOrg?._id;
  const [copied, setCopied] = useState(false);

  // -----item
  const {
    data: itemData,
    isLoading: itemLoading,
    error: itemError,
  } = useSingleItem(orgId, itemId);
  const item = itemData?.data;

  // -----loading skeleton
  if (itemLoading || !orgId) {
    return (
      <DashboardShell>
        <div className="animate-pulse space-y-4">
          <div className="h-3 w-40 rounded bg-[#efe7dd]" />
          <div className="h-9 w-2/5 rounded bg-[#efe7dd]" />
          <div className="h-72 max-w-xl rounded-xl bg-white" />
        </div>
      </DashboardShell>
    );
  }

  // -----not found or api failed
  if (itemError || !item) {
    const statusCode = itemError?.response?.status;
    const notFound = statusCode === 404 || statusCode === 400;
    return (
      <DashboardShell>
        <BackLink />
        <EmptyState
          icon={Package}
          title={notFound ? "Item not found" : "Failed to load item"}
          text={
            notFound
              ? "It may have been removed or the link is wrong."
              : "Please try again in a moment."
          }
        />
      </DashboardShell>
    );
  }

  const TypeIcon = itemTypeStyle[item.itemType]?.icon || Package;

  // -----wood fields the backend sent (empty ones are not shown)
  const wood = item.woodAttributes || {};
  const woodFields = [
    { label: "Botanical / Timber Species", value: wood.species },
    { label: "Timber Grade", value: wood.grade },
    {
      label: "Thickness",
      value: hasValue(wood.thickness) && `${wood.thickness} in`,
    },
    { label: "Width", value: hasValue(wood.width) && `${wood.width} in` },
    { label: "Length", value: hasValue(wood.length) && `${wood.length} ft` },
    {
      label: "Moisture Content",
      value: hasValue(wood.moistureContent) && `${wood.moistureContent}%`,
    },
  ].filter((field) => field.value);
  const hasWood = woodFields.length > 0;

  // -----copy sku to clipboard
  const handleCopySku = async () => {
    try {
      await navigator.clipboard.writeText(item.sku);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <DashboardShell>
      {/* ------back link, badges, name and sku */}
      <div>
        <BackLink />
        <div className="mt-2 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <ItemTypeBadge type={item.itemType} />
            {item.categoryId?.name && (
              <span className="rounded border border-[#e2d6c8] bg-white px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5a3e2b]">
                {item.categoryId.name}
              </span>
            )}
            <Badge tone={item.status === "ACTIVE" ? "green" : "neutral"}>
              {item.status}
            </Badge>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#ece4da] bg-[#f6f0e9] text-[#7a4a2a]">
              <TypeIcon className="h-5 w-5" />
            </span>
            <h1 className="font-serif text-2xl font-bold text-[#2a1a10] sm:text-3xl">
              {item.name}
            </h1>
            <button
              type="button"
              onClick={handleCopySku}
              title="Copy SKU"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#e2d6c8] bg-[#fdfbf8] px-2 py-1 font-mono text-[11px] font-semibold text-[#5a3e2b] hover:bg-[#f6f0e9]"
            >
              SKU: {item.sku}
              {copied ? (
                <Check className="h-3 w-3 text-emerald-700" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ------wood attributes (only when the item has them) and catalog details */}
      <div
        className={
          hasWood ? "grid grid-cols-1 gap-4 xl:grid-cols-3" : "max-w-xl"
        }
      >
        {hasWood && (
          <section className={`${cardClass} p-5 xl:col-span-2`}>
            <h2 className={cardTitle}>
              <Ruler className="h-4 w-4 text-[#7a4a2a]" />
              Wood Attributes & Technical Specifications
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
              {woodFields.map((field) => (
                <SpecField key={field.label} {...field} />
              ))}
            </div>
          </section>
        )}

        {/* ------catalog details */}
        <section className={`${cardClass} overflow-hidden`}>
          <div className="border-b border-[#f1ebe3] px-5 py-4">
            <h2 className={cardTitle}>
              <ClipboardList className="h-4 w-4 text-[#7a4a2a]" />
              Catalog Details
            </h2>
          </div>
          <dl className="divide-y divide-[#f1ebe3]">
            <DetailRow label="Item ID">
              <span className="font-mono">#{shortId(item._id)}</span>
            </DetailRow>
            <DetailRow label="SKU">
              <span className="font-mono">{item.sku}</span>
            </DetailRow>
            {item.categoryId?.name && (
              <DetailRow label="Category">{item.categoryId.name}</DetailRow>
            )}
            <DetailRow label="Item Type">
              <ItemTypeBadge type={item.itemType} />
            </DetailRow>
            <DetailRow label="Unit of Measure">
              <span className="font-mono">{item.unit}</span>
            </DetailRow>
            <DetailRow label="Status">
              <Badge tone={item.status === "ACTIVE" ? "green" : "neutral"}>
                {item.status}
              </Badge>
            </DetailRow>
            {item.createdAt && (
              <DetailRow label="Added On">
                <span className="font-mono">{dateTimeOf(item.createdAt)}</span>
              </DetailRow>
            )}
            {item.updatedAt && (
              <DetailRow label="Last Updated">
                <span className="font-mono">{dateTimeOf(item.updatedAt)}</span>
              </DetailRow>
            )}
          </dl>
        </section>
      </div>
    </DashboardShell>
  );
};

export default ItemDetailsPage;
