import { humanize } from "../../../dashboard/components/dashboardTheme";

// -----po status badge colors
const statusStyle = {
  DRAFT: "border-[#e2d6c8] bg-[#f6f0e9] text-[#5a3e2b]",
  PENDING: "border-amber-200 bg-amber-50 text-amber-700",
  APPROVED: "border-sky-200 bg-sky-50 text-sky-700",
  PARTIALLY_RECEIVED: "border-orange-200 bg-orange-50 text-orange-700",
  RECEIVED: "border-emerald-200 bg-emerald-50 text-emerald-700",
  CANCELLED: "border-red-200 bg-red-50 text-red-700",
};

// -----po status badge (used by the list and the details page)
const PoStatusBadge = ({ status }) => {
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

export default PoStatusBadge;
