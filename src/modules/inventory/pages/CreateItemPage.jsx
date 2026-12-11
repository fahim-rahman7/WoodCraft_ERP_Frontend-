import {
  ArrowLeft,
  Axe,
  Calculator,
  Check,
  ChevronDown,
  CircleAlert,
  CircleCheck,
  Copy,
  Hammer,
  IdCard,
  Paintbrush,
  RefreshCw,
  Ruler,
  Sofa,
  TriangleAlert,
} from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTenant } from "../../../context/TenantContext";
import { formatNumber } from "../../dashboard/components/dashboardTheme";
import { DashboardShell, PageHeader } from "../../dashboard/components/shared";
import { useCategories, useCreateItem } from "../hooks/items.hooks";

// -----design classes
const cardClass =
  "rounded-xl border border-[#ece4da] bg-white shadow-[0_1px_2px_rgba(60,35,20,0.05)]";
const smallLabel =
  "font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5a3e2b]";
const inputClass =
  "w-full rounded-md border border-[#ddd0c1] bg-[#fdfbf8] px-3 py-2.5 text-sm text-[#2a1a10] placeholder:text-[#b8a898] focus:border-transparent focus:outline-none focus:ring-2 focus:ring-[#7a4a2a]";
const hintClass = "mt-1 text-[11px] text-[#8a7b6f]";
const tagClass =
  "rounded border border-[#e2d6c8] bg-[#f6f0e9] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5a3e2b]";
const iconButtonClass =
  "flex w-10 shrink-0 cursor-pointer items-center justify-center border border-l-0 border-[#ddd0c1] bg-[#f6f0e9] text-[#5a3e2b] transition-colors hover:bg-[#efe7dd]";

// -----item types with icon, sku code and default unit
const itemTypeOptions = [
  { value: "RAW_MATERIAL", label: "Raw Timber", icon: Axe, code: "RM", unit: "CFT" },
  { value: "CONSUMABLE", label: "Consumables", icon: Paintbrush, code: "CN", unit: "LITER" },
  { value: "HARDWARE", label: "Hardware", icon: Hammer, code: "HW", unit: "PCS" },
  { value: "FINISHED_GOODS", label: "Finished Goods", icon: Sofa, code: "FG", unit: "PCS" },
];

// -----units (same as backend enum)
const unitOptions = [
  { value: "CFT", label: "CFT (Cubic Feet) — Solid Timber" },
  { value: "SFT", label: "SFT (Square Feet) — Panels & Veneer" },
  { value: "PCS", label: "PCS (Pieces)" },
  { value: "KG", label: "KG (Kilogram)" },
  { value: "LITER", label: "LITER (Litre)" },
  { value: "BOX", label: "BOX" },
  { value: "PACKET", label: "PACKET" },
];

// -----suggestions for species and grade (any other text can be typed)
const speciesSuggestions = [
  "Burmese Teak / Segun",
  "Mahogany",
  "Gamari",
  "Garjan",
  "Sal",
  "Chapalish",
  "Koroi",
  "Rain Tree / Shirish",
  "Jarul",
  "Pine",
];
// ----grade is saved without the word "Grade" (A -> shows as Grade A in lists)
const gradeSuggestions = ["A", "A Seasoned (Export)", "B", "C", "Commercial"];

// -----wood fields show only for these types
const woodTypes = ["RAW_MATERIAL", "FINISHED_GOODS"];

// -----numbers for the cft calculator
const cftToM3 = 0.0283168;
const woodDensity = 650; // ----kg per m³, average seasoned hardwood
const bundleSize = 50;

// -----empty form
const emptyForm = {
  itemType: "RAW_MATERIAL",
  name: "",
  sku: "",
  categoryId: "",
  unit: "CFT",
  status: "ACTIVE",
  species: "",
  grade: "",
  thickness: "",
  width: "",
  length: "",
  moistureContent: "",
};

// -----short code from text (Burmese Teak -> BT, Mahogany -> MAH)
const codeOf = (text) => {
  const words = (text || "")
    .replace(/[^a-zA-Z0-9 ]/g, " ")
    .split(" ")
    .filter(Boolean);
  if (words.length === 0) return "";
  if (words.length === 1) return words[0].slice(0, 3).toUpperCase();
  return words
    .slice(0, 3)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
};

// -----auto sku from type, species, category and thickness (RM-BTS-HP-02)
const buildSku = ({ itemType, species, categoryName, thickness, suffix }) =>
  [
    itemTypeOptions.find((type) => type.value === itemType)?.code,
    codeOf(species),
    codeOf(categoryName),
    thickness ? String(thickness).replace(".", "").padStart(2, "0") : "",
    suffix,
  ]
    .filter(Boolean)
    .join("-");

// -----number from an input ("" is left out of the payload)
const toNumber = (value) => (value === "" ? undefined : Number(value));

// -----card title with icon and a small tag (Basic Identification & Classification)
const CardTitle = ({ icon: Icon, title, subtitle, tag }) => {
  return (
    <header className="flex flex-wrap items-start justify-between gap-3 border-b border-[#f1ebe3] px-5 py-4">
      <div className="flex items-start gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#ece4da] bg-[#f6f0e9] text-[#7a4a2a]">
          <Icon className="h-4 w-4" />
        </span>
        <div>
          <h2 className="font-serif text-lg font-bold leading-tight text-[#2a1a10]">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-0.5 text-[11px] text-[#8a7b6f]">{subtitle}</p>
          )}
        </div>
      </div>
      {tag && <span className={tagClass}>{tag}</span>}
    </header>
  );
};

// -----label, right hint, input and bottom hint of one field
const Field = ({ label, required, rightHint, hint, children }) => {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-[#2a1a10]">
          {label}
          {required && <span className="ml-0.5 text-red-600">*</span>}
        </span>
        {rightHint && (
          <span className="font-mono text-[10px] text-[#8a7b6f]">{rightHint}</span>
        )}
      </div>
      {children}
      {hint && <p className={hintClass}>{hint}</p>}
    </div>
  );
};

// -----select with a chevron icon
const SelectBox = ({ value, onChange, children }) => {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={onChange}
        className={`${inputClass} cursor-pointer appearance-none pr-9`}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a6a52]" />
    </div>
  );
};

// -----size input with its unit and metric value (2 in -> 50.8 mm)
const SizeInput = ({ label, unit, value, onChange, nominal }) => {
  return (
    <div>
      <span className="mb-1 block text-xs font-semibold text-[#2a1a10]">
        {label}
      </span>
      <div className="relative">
        <input
          type="number"
          min="0"
          step="any"
          value={value}
          onChange={onChange}
          placeholder="0"
          className={`${inputClass} bg-white pr-10 font-mono`}
        />
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[11px] text-[#8a7b6f]">
          {unit}
        </span>
      </div>
      <p className="mt-1 font-mono text-[10px] text-[#8a7b6f]">Nominal: {nominal}</p>
    </div>
  );
};

const CreateItemPage = () => {
  const navigate = useNavigate();

  // -----active org
  const { currentOrg } = useTenant();
  const orgId = currentOrg?._id;

  // -----form values
  const [form, setForm] = useState(emptyForm);
  const [autoSku, setAutoSku] = useState(true);
  const [skuSuffix, setSkuSuffix] = useState("");
  const [copied, setCopied] = useState(false);
  const [pieces, setPieces] = useState("100");
  const [formError, setFormError] = useState("");

  // -----active categories for the dropdown
  const {
    data: categoriesData,
    isLoading: categoriesLoading,
    isError: categoriesError,
  } = useCategories(orgId, { status: "ACTIVE" });
  const categories = categoriesData?.data ?? [];

  // -----tanstack query data destracture
  const {
    mutate: createItem,
    isPending: createPending,
    error: createError,
    reset: createReset,
  } = useCreateItem();

  const showWood = woodTypes.includes(form.itemType);
  const isTimber = form.itemType === "RAW_MATERIAL";
  const selectedCategory = categories.find((item) => item._id === form.categoryId);

  // ----auto sku follows the form, manual sku is typed by the user
  const sku = autoSku
    ? buildSku({
        itemType: form.itemType,
        species: showWood ? form.species : "",
        categoryName: selectedCategory?.name,
        thickness: showWood ? form.thickness : "",
        suffix: skuSuffix,
      })
    : form.sku;

  // -----cft calculator (T" x W" x L') / 12
  const thickness = Number(form.thickness) || 0;
  const width = Number(form.width) || 0;
  const length = Number(form.length) || 0;
  const hasSize = thickness > 0 && width > 0 && length > 0;
  const cftPerPiece = hasSize ? (thickness * width * length) / 12 : 0;
  const weightPerPiece = cftPerPiece * cftToM3 * woodDensity;
  const bundleCft = cftPerPiece * bundleSize;
  const boardFeet = cftPerPiece * 12;
  const consignmentCft = cftPerPiece * (Number(pieces) || 0);

  // -----moisture inside the seasoned range or not (10% - 12%)
  const moisture =
    form.moistureContent === "" ? null : Number(form.moistureContent);
  const moistureNote =
    moisture == null
      ? { dot: "bg-[#c9b8a6]", text: "Optimal seasoned range (10% – 12%)" }
      : moisture > 12
        ? { dot: "bg-amber-500", text: "Above 12%, needs more drying" }
        : moisture < 10
          ? { dot: "bg-amber-500", text: "Below 10%, over-dried timber" }
          : { dot: "bg-emerald-500", text: "Inside the seasoned range (10% – 12%)" };

  // -----required fields that are still empty
  const missing = [
    !form.name.trim() && "Item name",
    !sku.trim() && "SKU",
    !form.categoryId && "Category",
    !form.unit && "Unit",
    isTimber && !form.species.trim() && "Timber species",
    isTimber && !form.grade.trim() && "Timber grade",
  ].filter(Boolean);

  // -----errors clear when the form changes
  const clearErrors = () => {
    setFormError("");
    createReset();
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    clearErrors();
  };

  // ----new type also sets its usual unit (timber -> CFT, hardware -> PCS)
  const handleTypeChange = (type) => {
    setForm((prev) => ({ ...prev, itemType: type.value, unit: type.unit }));
    clearErrors();
  };

  // -----sku
  const handleSkuChange = (e) => {
    setAutoSku(false);
    setForm((prev) => ({ ...prev, sku: e.target.value.toUpperCase() }));
    clearErrors();
  };

  const handleAutoSku = (e) => {
    const checked = e.target.checked;
    setAutoSku(checked);
    // ----auto code is kept in the box so it can be edited
    if (!checked) setForm((prev) => ({ ...prev, sku }));
    clearErrors();
  };

  // ----new random ending for the auto sku (01 - 99)
  const handleRegenerate = () => {
    setAutoSku(true);
    setSkuSuffix(String(Math.floor(Math.random() * 99) + 1).padStart(2, "0"));
    clearErrors();
  };

  const handleCopySku = async () => {
    if (!sku) return;
    try {
      await navigator.clipboard.writeText(sku);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ----clipboard is blocked by the browser
    }
  };

  // -----save item
  const handleSubmit = (e) => {
    e.preventDefault();

    if (missing.length > 0) {
      setFormError(`Please fill in: ${missing.join(", ")}.`);
      return;
    }

    const sizes = [form.thickness, form.width, form.length].filter(
      (value) => value !== "",
    );
    if (showWood && sizes.some((value) => Number(value) <= 0)) {
      setFormError("Thickness, width and length must be more than 0.");
      return;
    }
    if (showWood && moisture != null && (moisture < 0 || moisture > 100)) {
      setFormError("Moisture content must be between 0 and 100.");
      return;
    }

    // ----wood fields only for timber and finished goods, empty ones are left out
    const woodAttributes = showWood
      ? Object.fromEntries(
          Object.entries({
            species: form.species.trim(),
            grade: form.grade.trim(),
            thickness: toNumber(form.thickness),
            width: toNumber(form.width),
            length: toNumber(form.length),
            moistureContent: toNumber(form.moistureContent),
          }).filter(([, value]) => value !== "" && value !== undefined),
        )
      : {};

    const payload = {
      itemType: form.itemType,
      name: form.name.trim(),
      sku: sku.trim().toUpperCase(),
      categoryId: form.categoryId,
      unit: form.unit,
      status: form.status,
      ...(Object.keys(woodAttributes).length > 0 && { woodAttributes }),
    };

    createItem({ orgId, payload }, { onSuccess: () => navigate("/items") });
  };

  const errorText =
    formError ||
    (createError
      ? createError.response?.data?.message ||
        "Failed to create item. Please try again."
      : "");

  return (
    <DashboardShell>
      {/* ------back link */}
      <Link
        to="/items"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6b5d52] hover:text-[#2a1a10]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Items
      </Link>

      {/* ------page header */}
      <PageHeader
        eyebrow="Inventory · New Item"
        tag="Catalog"
        title="Create Item"
        subtitle="Register a timber, consumable, hardware or finished goods item with its specs and dimensions for factory production."
      />

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3"
      >
        <div className="space-y-6 xl:col-span-2">
          {/* -------------step 1: basic identification */}
          <section className={cardClass}>
            <CardTitle
              icon={IdCard}
              title="Basic Identification & Classification"
              tag="Step 1 of 2"
            />
            <div className="space-y-5 p-5">
              {/* ------item type */}
              <div>
                <span className={smallLabel}>Master Item Type Classification</span>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {itemTypeOptions.map((type) => {
                    const Icon = type.icon;
                    const active = form.itemType === type.value;
                    return (
                      <button
                        key={type.value}
                        type="button"
                        onClick={() => handleTypeChange(type)}
                        className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-md border px-3 py-2.5 text-sm font-semibold transition-colors ${
                          active
                            ? "border-[#3b2213] bg-[#3b2213] text-white"
                            : "border-[#e2d6c8] bg-white text-[#5a3e2b] hover:bg-[#f6f0e9]"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        {type.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* ------name */}
              <Field
                label="Item Name"
                required
                rightHint="Official Mill Register Name"
                hint="Recommended syntax: [Species] [Cut / Form] [Thickness] [Grain Grade]"
              >
                <input
                  type="text"
                  value={form.name}
                  onChange={handleChange("name")}
                  placeholder="e.g. Burmese Teak Plank 2in (Quarter Sawn)"
                  className={inputClass}
                />
              </Field>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {/* ------sku */}
                <Field label="SKU / Item Code" required rightHint="Monospace ID">
                  <div className="flex">
                    <input
                      type="text"
                      value={sku}
                      onChange={handleSkuChange}
                      placeholder="e.g. TK-PLK-02-BD"
                      className={`${inputClass} rounded-r-none font-mono uppercase`}
                    />
                    <button
                      type="button"
                      onClick={handleRegenerate}
                      title="Generate a new code"
                      aria-label="Generate a new code"
                      className={iconButtonClass}
                    >
                      <RefreshCw className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleCopySku}
                      title="Copy SKU"
                      aria-label="Copy SKU"
                      className={`${iconButtonClass} rounded-r-md`}
                    >
                      {copied ? (
                        <Check className="h-4 w-4 text-emerald-700" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  <label className="mt-2 flex cursor-pointer items-start gap-2 text-[11px] text-[#6b5d52]">
                    <input
                      type="checkbox"
                      checked={autoSku}
                      onChange={handleAutoSku}
                      className="mt-0.5 h-3.5 w-3.5 cursor-pointer accent-[#3b2213]"
                    />
                    Auto-generate code from item type, category and wood species
                  </label>
                </Field>

                {/* ------category */}
                <Field
                  label="Item Category"
                  required
                  hint="Classifies warehousing bay rules and scrap yield calculations."
                >
                  <SelectBox
                    value={form.categoryId}
                    onChange={handleChange("categoryId")}
                  >
                    <option value="">
                      {categoriesLoading
                        ? "Loading categories..."
                        : categoriesError
                          ? "Categories failed to load"
                          : "Select a category"}
                    </option>
                    {categories.map((item) => (
                      <option key={item._id} value={item._id}>
                        {item.name}
                      </option>
                    ))}
                  </SelectBox>
                  {categoriesError && (
                    <p className="mt-1 text-[11px] text-red-600">
                      Category list could not be loaded. Please try again later.
                    </p>
                  )}
                  {!categoriesLoading && !categoriesError && categories.length === 0 && (
                    <p className="mt-1 text-[11px] text-red-600">
                      No active category found. Add a category first.
                    </p>
                  )}
                </Field>

                {/* ------unit */}
                <Field label="Primary Unit of Measure (UOM)" required>
                  <SelectBox value={form.unit} onChange={handleChange("unit")}>
                    {unitOptions.map((unit) => (
                      <option key={unit.value} value={unit.value}>
                        {unit.label}
                      </option>
                    ))}
                  </SelectBox>
                </Field>

                {/* ------status switch */}
                <div className="flex items-center justify-between gap-3 self-end rounded-lg border border-[#ece4da] bg-[#fbf8f4] px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold text-[#2a1a10]">
                      Active Catalog Status
                    </p>
                    <p className="text-[11px] text-[#8a7b6f]">
                      Active items can be used in purchase orders, stock and
                      production.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={form.status === "ACTIVE"}
                    aria-label="Active catalog status"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        status: prev.status === "ACTIVE" ? "INACTIVE" : "ACTIVE",
                      }))
                    }
                    className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors ${
                      form.status === "ACTIVE" ? "bg-[#3b2213]" : "bg-[#d6c8b8]"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                        form.status === "ACTIVE" ? "left-[22px]" : "left-0.5"
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* -------------step 2: wood attributes (only timber and finished goods) */}
          {showWood ? (
            <section className={cardClass}>
              <CardTitle
                icon={Ruler}
                title="Wood Attributes & Dimensions"
                subtitle="Species, size and moisture used by cutting and stock calculations."
                tag="Step 2 of 2"
              />
              <div className="space-y-5 p-5">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <Field label="Timber Species" required={isTimber}>
                    <input
                      type="text"
                      list="species-options"
                      value={form.species}
                      onChange={handleChange("species")}
                      placeholder="e.g. Burmese Teak / Segun"
                      className={inputClass}
                    />
                    <datalist id="species-options">
                      {speciesSuggestions.map((item) => (
                        <option key={item} value={item} />
                      ))}
                    </datalist>
                  </Field>
                  <Field
                    label="Timber Grade"
                    required={isTimber}
                    hint="Only the grade, e.g. A or B (lists show it as Grade A)."
                  >
                    <input
                      type="text"
                      list="grade-options"
                      value={form.grade}
                      onChange={handleChange("grade")}
                      placeholder="e.g. A Seasoned (Export)"
                      className={inputClass}
                    />
                    <datalist id="grade-options">
                      {gradeSuggestions.map((item) => (
                        <option key={item} value={item} />
                      ))}
                    </datalist>
                  </Field>
                </div>

                {/* ------size */}
                <div className="rounded-lg border border-[#ece4da] bg-[#fbf8f4] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className={smallLabel}>Standard Dimensional Profile</span>
                    <span className="font-mono text-[10px] text-[#8a7b6f]">
                      Live calculation
                    </span>
                  </div>
                  <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <SizeInput
                      label="Thickness (T)"
                      unit="in"
                      value={form.thickness}
                      onChange={handleChange("thickness")}
                      nominal={thickness ? `${formatNumber(thickness * 25.4, 1)} mm` : "—"}
                    />
                    <SizeInput
                      label="Width (W)"
                      unit="in"
                      value={form.width}
                      onChange={handleChange("width")}
                      nominal={width ? `${formatNumber(width * 25.4, 1)} mm` : "—"}
                    />
                    <SizeInput
                      label="Length (L)"
                      unit="ft"
                      value={form.length}
                      onChange={handleChange("length")}
                      nominal={length ? `${formatNumber(length * 0.3048, 2)} m` : "—"}
                    />
                  </div>
                </div>

                {/* ------moisture */}
                <div className="md:w-1/2">
                  <Field label="Moisture Content" rightHint="Target: 12.0%">
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="0.1"
                        value={form.moistureContent}
                        onChange={handleChange("moistureContent")}
                        placeholder="e.g. 10.5"
                        className={`${inputClass} pr-14 font-mono`}
                      />
                      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[11px] text-[#8a7b6f]">
                        % MC
                      </span>
                    </div>
                    <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[#6b5d52]">
                      <span className={`h-1.5 w-1.5 rounded-full ${moistureNote.dot}`} />
                      {moistureNote.text}
                    </p>
                  </Field>
                </div>
              </div>
            </section>
          ) : (
            <section className={`${cardClass} flex items-start gap-3 p-5`}>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#ece4da] bg-[#f6f0e9] text-[#7a4a2a]">
                <Ruler className="h-4 w-4" />
              </span>
              <div>
                <p className="font-serif text-base font-bold text-[#2a1a10]">
                  No wood attributes needed
                </p>
                <p className="mt-0.5 text-xs text-[#8a7b6f]">
                  Species, size and moisture are only for raw timber and
                  finished goods.
                </p>
              </div>
            </section>
          )}
        </div>

        {/* ------right side: calculator and save */}
        <aside className="space-y-6 xl:sticky xl:top-20">
          {/* ------live cft calculator (only for wood items, not saved) */}
          {showWood && (
            <section className={cardClass}>
              <header className="flex items-center justify-between gap-2 border-b border-[#f1ebe3] px-5 py-3.5">
                <h2 className="flex items-center gap-2 font-serif text-base font-bold text-[#2a1a10]">
                  <Calculator className="h-4 w-4 text-[#7a4a2a]" />
                  Live CFT Calculator
                </h2>
                <span className={tagClass}>Standard Mill Math</span>
              </header>
              <div className="space-y-4 p-5">
                <p className="rounded-md border border-[#ece4da] bg-[#fbf8f4] px-3 py-2 font-mono text-[11px] text-[#5a3e2b]">
                  (T&quot; × W&quot; × L&apos;) ÷ 12 = CFT per piece
                </p>

                {/* ------volume and weight */}
                <div className="rounded-lg bg-[#2a1a10] p-4 text-white">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-[9px] uppercase tracking-wider text-[#d9c4ad]">
                        Volume per piece
                      </p>
                      <p className="font-serif text-3xl font-bold">
                        {formatNumber(cftPerPiece, 3)}
                        <span className="ml-1 text-sm">CFT</span>
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-[9px] uppercase tracking-wider text-[#d9c4ad]">
                        Est. dry weight
                      </p>
                      <p className="font-serif text-xl font-bold">
                        {formatNumber(weightPerPiece, 1)} kg
                      </p>
                      <p className="font-mono text-[10px] text-[#d9c4ad]">
                        ρ: {woodDensity} kg/m³
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex items-end justify-between gap-3 border-t border-white/15 pt-3">
                    <div>
                      <p className="font-mono text-[9px] uppercase tracking-wider text-[#d9c4ad]">
                        Std bundle ({bundleSize} pcs)
                      </p>
                      <p className="font-mono text-sm font-bold">
                        {formatNumber(bundleCft, 2)} CFT
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-[9px] uppercase tracking-wider text-[#d9c4ad]">
                        Board feet
                      </p>
                      <p className="font-mono text-sm font-bold">
                        {formatNumber(boardFeet, 1)} BF
                      </p>
                    </div>
                  </div>
                </div>

                {/* ------batch multiplier */}
                <div className="rounded-lg border border-[#ece4da] p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className={smallLabel}>Batch Multiplier</span>
                    <span className="font-mono text-[10px] text-[#8a7b6f]">
                      Estimator
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-3">
                    <div className="relative w-28">
                      <input
                        type="number"
                        min="0"
                        value={pieces}
                        onChange={(e) => setPieces(e.target.value)}
                        aria-label="Number of pieces"
                        className={`${inputClass} py-2 pr-10 font-mono`}
                      />
                      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[11px] text-[#8a7b6f]">
                        pcs
                      </span>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] text-[#8a7b6f]">Consignment yield</p>
                      <p className="font-mono text-sm font-bold text-[#2a1a10]">
                        {formatNumber(consignmentCft, 2)} CFT
                      </p>
                    </div>
                  </div>
                </div>

                <p className="text-[11px] text-[#8a7b6f]">
                  {hasSize
                    ? "Calculator only, these numbers are not saved."
                    : "Enter thickness, width and length to calculate."}
                </p>
              </div>
            </section>
          )}

          {/* ------validations and save */}
          <section className={`${cardClass} space-y-3 p-4`}>
            <p className="flex items-center gap-2 text-xs">
              {missing.length === 0 ? (
                <>
                  <CircleCheck className="h-4 w-4 text-emerald-600" />
                  <span className="font-mono font-semibold text-emerald-700">
                    Validations OK
                  </span>
                </>
              ) : (
                <>
                  <CircleAlert className="h-4 w-4 text-amber-600" />
                  <span className="font-mono font-semibold text-amber-700">
                    {missing.length} required{" "}
                    {missing.length === 1 ? "field" : "fields"} left
                  </span>
                </>
              )}
            </p>

            {/* ------form or backend error */}
            {errorText && (
              <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                <TriangleAlert className="mt-px h-4 w-4 shrink-0" />
                <span>{errorText}</span>
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => navigate("/items")}
                className="flex-1 cursor-pointer rounded-md border border-[#e2d6c8] bg-white px-4 py-2.5 text-sm font-semibold text-[#3b2213] transition-colors hover:bg-[#f6f0e9]"
              >
                Discard
              </button>
              <button
                type="submit"
                disabled={createPending}
                className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-md bg-[#3b2213] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#4d2e1a] disabled:opacity-50"
              >
                {!createPending && <Check className="h-4 w-4" />}
                {createPending ? "Saving..." : "Save Item"}
              </button>
            </div>
          </section>
        </aside>
      </form>
    </DashboardShell>
  );
};

export default CreateItemPage;
