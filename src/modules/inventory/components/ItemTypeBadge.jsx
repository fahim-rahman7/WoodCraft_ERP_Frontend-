import { itemTypeStyle } from "./itemTypeStyle";

// -----item type badge (RAW_MATERIAL), used by the item list and item details
const ItemTypeBadge = ({ type }) => {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
        itemTypeStyle[type]?.className || itemTypeStyle.HARDWARE.className
      }`}
    >
      {type || "—"}
    </span>
  );
};

export default ItemTypeBadge;
