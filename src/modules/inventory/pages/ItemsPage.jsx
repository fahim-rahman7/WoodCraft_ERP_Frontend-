import {
  Armchair,
  Barcode,
  ChevronDown,
  FlaskConical,
  Layers,
  Package,
  PackageX,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  TreePine,
  TrendingUp,
  TriangleAlert,
  Wrench,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTenant } from "../../../context/TenantContext";
import {
  formatNumber,
  formatPercent,
  humanize,
} from "../../dashboard/components/dashboardTheme";
import {
  ActionButton,
  DashboardShell,
  EmptyState,
  MetricCard,
  ProgressBar,
  TableHeader,
} from "../../dashboard/components/shared";
import { useItems } from "../hooks/items.hooks";
import { useStockSummary } from "../hooks/stocks.hooks";

// -----design classes
const cardClass =
  "rounded-xl border border-[#ece4da] bg-white shadow-[0_1px_2px_rgba(60,35,20,0.05)]";
const selectClass =
  "w-full cursor-pointer appearance-none rounded-md border border-[#e2d6c8] bg-white py-2 pl-3 pr-8 text-xs font-medium text-[#2a1a10] focus:outline-none focus:ring-2 focus:ring-[#7a4a2a]";
const searchClass =
  "w-full rounded-md border border-[#e2d6c8] bg-[#fdfbf8] py-2 pl-9 pr-3 text-sm text-[#2a1a10] placeholder:text-[#a89888] focus:border-transparent focus:outline-none focus:ring-2 focus:ring-[#7a4a2a]";
const quickButtonClass =
  "cursor-pointer rounded-md border border-[#e2d6c8] bg-white px-3 py-1.5 text-xs font-semibold text-[#2a1a10] transition-colors hover:bg-[#f6f0e9]";

// -----item types (same as backend enum)
const itemTypes = ["RAW_MATERIAL", "CONSUMABLE", "FINISHED_GOODS", "HARDWARE"];

// -----type badge color and row icon
const typeStyle = {
  RAW_MATERIAL: {
    className: "border-[#3b2213] bg-[#3b2213] text-white",
    icon: Layers,
  },
  FINISHED_GOODS: {
    className: "border-emerald-800 bg-emerald-800 text-white",
    icon: Armchair,
  },
  HARDWARE: {
    className: "border-[#e2d6c8] bg-[#efe7dd] text-[#5a3e2b]",
    icon: Wrench,
  },
  CONSUMABLE: {
    className: "border-amber-200 bg-amber-100 text-amber-800",
    icon: FlaskConical,
  },
};

// -----sum of one field in a list
const sumBy = (list, pick) =>
  list.reduce((total, item) => total + (Number(pick(item)) || 0), 0);

// -----wood size, grade and species in one line (2 × 6 × 8 · Grade A · Tectona grandis)
const itemSpecs = (item) => {
  const wood = item.woodAttributes || {};
  const size = [wood.thickness, wood.width, wood.length].every(
    (value) => value != null,
  )
    ? `${wood.thickness} × ${wood.width} × ${wood.length}`
    : null;

  // ----"A" shows as Grade A, a grade that already says "Grade" stays as it is
  const grade =
    wood.grade && (/^grade/i.test(wood.grade) ? wood.grade : `Grade ${wood.grade}`);

  return [size, grade, wood.species]
    .filter(Boolean)
    .join(" · ");
};

// -----stock rows added up per item ({ itemId: { quantity, available, warehouses } })
const stockByItem = (stocks) =>
  stocks.reduce((acc, stock) => {
    const id = stock.itemId?._id || stock.itemId;
    if (!id) return acc;

    // ----first row of this item
    if (!acc[id]) {
      acc[id] = { quantity: 0, available: 0, warehouses: [] };
    }

    acc[id].quantity += Number(stock.quantity) || 0;
    acc[id].available += Number(stock.availableQuantity) || 0;
    const warehouse = stock.warehouseId?.name;
    if (warehouse && !acc[id].warehouses.includes(warehouse)) {
      acc[id].warehouses.push(warehouse);
    }
    return acc;
  }, {});

// -----first day of this quarter (oct, nov, dec -> 1 oct)
const quarterStart = (date) =>
  new Date(date.getFullYear(), Math.floor(date.getMonth() / 3) * 3, 1);

// -----names joined like "Dining, Executive & Custom"
const joinNames = (names) =>
  names.length <= 1
    ? names[0] || ""
    : `${names.slice(0, -1).join(", ")} & ${names[names.length - 1]}`;

// -----time as 14:32
const timeOf = (value) =>
  value
    ? new Date(value).toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";

// -----filter dropdown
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

// -----item type badge (RAW_MATERIAL)
const TypeBadge = ({ type }) => {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
        typeStyle[type]?.className || typeStyle.HARDWARE.className
      }`}
    >
      {type || "—"}
    </span>
  );
};

// -----available qty with a bar (bar = free part of the physical stock)
const StockLevel = ({ stock, unit, loading, failed }) => {
  if (loading || failed) {
    return (
      <span className="font-mono text-[11px] text-[#a89888]">
        {loading ? "Loading..." : "Stock not available"}
      </span>
    );
  }

  const quantity = stock?.quantity || 0;
  const available = stock?.available || 0;
  const inStock = available > 0;

  return (
    <div className="w-44">
      <div className="flex items-baseline justify-between gap-2">
        <span
          className={`font-mono text-sm font-bold ${
            inStock ? "text-emerald-700" : "text-red-700"
          }`}
        >
          {formatNumber(available, 2)} {unit}
        </span>
        <span className="font-mono text-[10px] text-[#8a7b6f]">
          {quantity > 0 ? `Total: ${formatNumber(quantity, 2)}` : "No stock"}
        </span>
      </div>
      <div className="mt-1.5">
        <ProgressBar
          value={available}
          max={quantity}
          tone={inStock ? "green" : "red"}
        />
      </div>
    </div>
  );
};

const ItemsPage = () => {
  const navigate = useNavigate();

  // -----active org
  const { currentOrg } = useTenant();
  const orgId = currentOrg?._id;

  // -----item list
  const {
    data: itemsData,
    isLoading: itemsLoading,
    isError: itemsError,
    dataUpdatedAt: itemsUpdatedAt,
  } = useItems(orgId);
  const items = itemsData?.data ?? [];

  // -----stock summary (for stock level, warehouse and summary cards)
  const {
    data: stocksData,
    isLoading: stocksLoading,
    isError: stocksError,
  } = useStockSummary(orgId);
  const stocks = stocksData?.data ?? [];

  // -----search and filters
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  const [itemType, setItemType] = useState("ALL");
  const [stockLevel, setStockLevel] = useState("ALL");

  const stockOf = stockByItem(stocks);
  const availableOf = (item) => stockOf[item._id]?.available || 0;
  const stockReady = !stocksLoading && !stocksError;

  // -----category options (from the loaded items)
  const categoryOptions = Object.values(
    items.reduce((acc, item) => {
      const itemCategory = item.categoryId;
      if (itemCategory?._id) {
        acc[itemCategory._id] = { id: itemCategory._id, name: itemCategory.name };
      }
      return acc;
    }, {}),
  ).sort((a, b) => a.name.localeCompare(b.name));

  // -----summary numbers
  const now = new Date();
  const activeCount = items.filter((item) => item.status === "ACTIVE").length;
  const activePercent = items.length ? (activeCount / items.length) * 100 : 0;
  const addedThisQuarter = items.filter(
    (item) => item.createdAt && new Date(item.createdAt) >= quarterStart(now),
  ).length;
  const quarter = Math.floor(now.getMonth() / 3) + 1;

  // ----raw timber stock in CFT
  const rawStocks = stocks.filter(
    (stock) =>
      stock.itemId?.itemType === "RAW_MATERIAL" && stock.itemId?.unit === "CFT",
  );
  const rawVolume = sumBy(rawStocks, (stock) => stock.quantity);
  const rawAvailable = sumBy(rawStocks, (stock) => stock.availableQuantity);
  const rawWarehouses = new Set(
    rawStocks
      .map((stock) => stock.warehouseId?._id || stock.warehouseId)
      .filter(Boolean),
  ).size;

  // ----active items with no free stock (never received or ran out)
  const outOfStock = items.filter(
    (item) => item.status === "ACTIVE" && availableOf(item) <= 0,
  );
  const neverStocked = outOfStock.filter((item) => !stockOf[item._id]).length;

  // ----active finished goods
  const finishedGoods = items.filter(
    (item) => item.status === "ACTIVE" && item.itemType === "FINISHED_GOODS",
  );
  const finishedCategories = [
    ...new Set(finishedGoods.map((item) => item.categoryId?.name).filter(Boolean)),
  ].slice(0, 3);
  const finishedInStock = finishedGoods.filter(
    (item) => availableOf(item) > 0,
  ).length;

  // ----raw timber items that have moisture recorded
  const timberItems = items.filter((item) => item.itemType === "RAW_MATERIAL");
  const moistureCount = timberItems.filter(
    (item) => item.woodAttributes?.moistureContent != null,
  ).length;

  // -----filtered list (search runs on the loaded list)
  const keyword = search.trim().toLowerCase();
  const filteredItems = items.filter((item) => {
    const matchesSearch =
      !keyword ||
      [item.name, item.sku, item.woodAttributes?.species].some((value) =>
        value?.toLowerCase().includes(keyword),
      );
    const matchesCategory =
      category === "ALL" || item.categoryId?._id === category;
    const matchesType = itemType === "ALL" || item.itemType === itemType;
    const matchesStock =
      stockLevel === "ALL" ||
      (stockLevel === "IN_STOCK" ? availableOf(item) > 0 : availableOf(item) <= 0);
    return matchesSearch && matchesCategory && matchesType && matchesStock;
  });

  const hasFilters =
    search !== "" ||
    category !== "ALL" ||
    itemType !== "ALL" ||
    stockLevel !== "ALL";

  const handleResetFilters = () => {
    setSearch("");
    setCategory("ALL");
    setItemType("ALL");
    setStockLevel("ALL");
  };

  return (
    <DashboardShell>
      {/* ------summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Total Catalog Items"
          icon={Barcode}
          value={itemsLoading ? "—" : formatNumber(items.length)}
          unit="SKUs"
          sub={
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 text-emerald-700">
                <TrendingUp className="h-3.5 w-3.5" />+{addedThisQuarter} added Q
                {quarter}
              </span>
              <span>{formatPercent(activePercent)} catalog active</span>
            </div>
          }
        />
        <MetricCard
          label="Raw Timber Volume"
          icon={TreePine}
          value={stockReady ? formatNumber(rawVolume, 2) : "—"}
          unit="CFT"
          sub={
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>{formatNumber(rawAvailable, 2)} CFT available</span>
              <span>
                {rawWarehouses} {rawWarehouses === 1 ? "warehouse" : "warehouses"}
              </span>
            </div>
          }
        />
        <MetricCard
          label="Out of Stock"
          icon={PackageX}
          value={
            <span className="text-red-700">
              {stockReady && !itemsLoading ? outOfStock.length : "—"}
              <span className="ml-1.5 text-sm">Active items</span>
            </span>
          }
          sub={
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded border border-red-200 bg-red-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-red-700">
                {neverStocked} never received
              </span>
              <span className="font-mono text-[11px] text-red-700">
                {outOfStock.length - neverStocked} ran out
              </span>
            </div>
          }
        />
        <MetricCard
          label="Active Finished Goods"
          icon={Armchair}
          value={itemsLoading ? "—" : formatNumber(finishedGoods.length)}
          unit="Models"
          sub={
            <div className="flex items-start justify-between gap-2">
              <span className="min-w-0">
                {joinNames(finishedCategories) || "No finished goods yet"}
              </span>
              <span className="shrink-0">{finishedInStock} in stock</span>
            </div>
          }
        />
      </div>

      {/* ------search and filters */}
      <section
        className={`${cardClass} flex flex-col gap-3 p-4 xl:flex-row xl:items-center`}
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a89888]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by item name, SKU or species"
            className={searchClass}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <FilterSelect value={category} onChange={setCategory} className="w-44">
            <option value="ALL">All Categories</option>
            {categoryOptions.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </FilterSelect>
          <FilterSelect value={itemType} onChange={setItemType} className="w-40">
            <option value="ALL">All Item Types</option>
            {itemTypes.map((type) => (
              <option key={type} value={type}>
                {humanize(type)}
              </option>
            ))}
          </FilterSelect>
          <FilterSelect
            value={stockLevel}
            onChange={setStockLevel}
            className="w-40"
          >
            <option value="ALL">All Stock Levels</option>
            <option value="IN_STOCK">In Stock</option>
            <option value="OUT_OF_STOCK">Out of Stock</option>
          </FilterSelect>
          <button
            type="button"
            onClick={handleResetFilters}
            disabled={!hasFilters}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold text-[#3b2213] transition-colors hover:bg-[#f6f0e9] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Filters
          </button>
          {/* ----opens the create item page */}
          <ActionButton icon={Plus} onClick={() => navigate("/items/new")}>
            Add Item
          </ActionButton>
        </div>
      </section>

      {/* ------item list */}
      <section className={cardClass}>
        {itemsLoading ? (
          // -----loading skeleton
          <div className="divide-y divide-[#f1ebe3]">
            {[0, 1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="flex animate-pulse items-center gap-6 px-5 py-4"
              >
                <div className="h-9 w-9 rounded-md bg-[#efe7dd]" />
                <div className="flex-1 space-y-2">
                  <div className="h-3.5 w-1/3 rounded bg-[#efe7dd]" />
                  <div className="h-3 w-1/4 rounded bg-[#f3ede6]" />
                </div>
                <div className="h-4 w-24 rounded bg-[#f3ede6]" />
                <div className="h-5 w-24 rounded bg-[#efe7dd]" />
                <div className="h-4 w-36 rounded bg-[#f3ede6]" />
              </div>
            ))}
          </div>
        ) : itemsError ? (
          // -----api failed
          <div className="p-5">
            <div className="flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 p-6 text-sm text-red-700">
              <TriangleAlert className="h-4 w-4" />
              Failed to load items.
            </div>
          </div>
        ) : items.length === 0 ? (
          // -----no item yet
          <div className="p-5">
            <EmptyState
              icon={Package}
              title="No items yet"
              text="Items added to the catalog will show here."
            />
          </div>
        ) : filteredItems.length === 0 ? (
          // -----search found nothing
          <div className="p-5">
            <EmptyState
              icon={Search}
              title="No items match your filters"
              text="Try a different name, SKU or filter."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-left text-sm">
              <TableHeader
                columns={[
                  { label: "Item & Specifications" },
                  { label: "Category" },
                  { label: "Type" },
                  { label: "Unit" },
                  { label: "Stock Level" },
                ]}
              />
              <tbody className="divide-y divide-[#f1ebe3]">
                {filteredItems.map((item) => {
                  const Icon = typeStyle[item.itemType]?.icon || Package;
                  const specs = itemSpecs(item);
                  const moisture = item.woodAttributes?.moistureContent;
                  const stock = stockOf[item._id];
                  return (
                    <tr
                      key={item._id}
                      className="align-middle transition-colors hover:bg-[#fbf8f4]"
                    >
                      {/* ------icon, name, badges, sku and specs */}
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#ece4da] bg-[#f6f0e9] text-[#7a4a2a]">
                            <Icon className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="flex flex-wrap items-center gap-2">
                              <span className="font-serif font-bold text-[#2a1a10]">
                                {item.name}
                              </span>
                              {moisture != null && (
                                <span className="rounded border border-[#f0d9c2] bg-[#fbeee0] px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-[#9a5a2a]">
                                  {moisture}% MC
                                </span>
                              )}
                              {item.status === "INACTIVE" && (
                                <span className="rounded border border-[#e2d6c8] bg-[#f6f0e9] px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-[#8a7b6f]">
                                  Inactive
                                </span>
                              )}
                            </p>
                            <p className="mt-0.5 font-mono text-[11px] text-[#8a7b6f]">
                              SKU: {item.sku}
                              {specs && ` · ${specs}`}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* ------category and warehouse */}
                      <td className="px-5 py-3.5">
                        <p className="text-xs font-semibold text-[#2a1a10]">
                          {item.categoryId?.name || "Uncategorized"}
                        </p>
                        {stock?.warehouses.length > 0 && (
                          <p className="mt-0.5 text-[11px] text-[#9a6a3a]">
                            {stock.warehouses[0]}
                            {stock.warehouses.length > 1 &&
                              ` +${stock.warehouses.length - 1} more`}
                          </p>
                        )}
                      </td>

                      {/* ------type */}
                      <td className="px-5 py-3.5">
                        <TypeBadge type={item.itemType} />
                      </td>

                      {/* ------unit */}
                      <td className="px-5 py-3.5 font-mono text-xs font-bold text-[#2a1a10]">
                        {item.unit}
                      </td>

                      {/* ------stock level */}
                      <td className="px-5 py-3.5">
                        <StockLevel
                          stock={stock}
                          unit={item.unit}
                          loading={stocksLoading}
                          failed={stocksError}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* ------list footer */}
        {!itemsLoading && !itemsError && items.length > 0 && (
          <div className="border-t border-[#f1ebe3] px-5 py-3 font-mono text-[11px] text-[#8a7b6f]">
            Showing {filteredItems.length} of {items.length} items
          </div>
        )}
      </section>

      {/* ------bottom bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#ece4da] bg-[#fbf8f4] px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="flex items-center gap-2 text-xs font-semibold text-[#5a3e2b]">
            <ShieldCheck className="h-4 w-4 text-[#7a4a2a]" />
            Moisture recorded on {moistureCount} of {timberItems.length} raw
            timber items
          </p>
          <p className="flex items-center gap-2 font-mono text-[11px] text-[#8a7b6f]">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Last synced {timeOf(itemsUpdatedAt)}
          </p>
        </div>

        {/* ----quick actions: only design for now */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-[#8a7b6f]">Quick Actions:</span>
          <button type="button" className={quickButtonClass}>
            Print Barcode Labels
          </button>
          <button type="button" className={quickButtonClass}>
            Stock Reorder Worksheet
          </button>
        </div>
      </div>
    </DashboardShell>
  );
};

export default ItemsPage;
