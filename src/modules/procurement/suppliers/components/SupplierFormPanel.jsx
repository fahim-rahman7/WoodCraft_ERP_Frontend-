import { Check, TriangleAlert, X } from "lucide-react";
import { useEffect, useState } from "react";

// -----design classes
const inputClass =
  "w-full rounded-md border border-[#ddd0c1] bg-[#fdfbf8] px-3 py-2.5 text-sm text-[#2a1a10] placeholder:text-[#b8a898] focus:border-transparent focus:outline-none focus:ring-2 focus:ring-[#7a4a2a]";
const labelClass = "text-xs font-semibold text-[#2a1a10]";
const hintClass = "mt-1 text-[11px] text-[#8a7b6f]";

// -----empty form (add supplier)
const emptyValues = {
  name: "",
  phone: "",
  email: "",
  address: "",
  status: "ACTIVE",
};

// -----section title with step number
const SectionTitle = ({ title, step }) => {
  return (
    <div className="flex items-center justify-between border-b border-[#f1ebe3] pb-2">
      <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#2a1a10]">
        {title}
      </h3>
      <span className="font-mono text-[10px] text-[#8a7b6f]">{step}</span>
    </div>
  );
};

// -----label, input and hint of one field
const Field = ({ label, required, hint, optional, children }) => {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <span className={labelClass}>
          {label}
          {required && <span className="ml-0.5 text-red-600">*</span>}
        </span>
        {optional && (
          <span className="font-mono text-[10px] text-[#8a7b6f]">Optional</span>
        )}
      </div>
      {children}
      {hint && <p className={hintClass}>{hint}</p>}
    </div>
  );
};

// -----slide-over supplier form (used by add supplier and edit supplier)
// ----onSubmit gets trimmed values: { name, phone, email, address, status }
const SupplierFormPanel = ({
  eyebrow = "Procurement Registry",
  title,
  description,
  initialValues,
  submitLabel = "Save Supplier",
  pendingLabel = "Saving...",
  isPending = false,
  errorMessage,
  onSubmit,
  onClose,
}) => {
  // -----form values
  const [form, setForm] = useState(() => ({
    ...emptyValues,
    ...initialValues,
  }));

  const handleChange = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  // -----esc key closes the panel
  useEffect(() => {
    const handleKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: (form.email || "").trim(),
      address: (form.address || "").trim(),
      status: form.status,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* ------backdrop (click to close) */}
      <div
        className="absolute inset-0 bg-[#2a1a10]/30 backdrop-blur-[2px]"
        onClick={onClose}
      />

      {/* ------panel */}
      <aside className="relative flex h-full w-full max-w-xl flex-col bg-white shadow-2xl">
        {/* ------header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#ece4da] bg-[#fbf8f4] px-6 py-5">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6b5d52]">
              {eyebrow}
            </p>
            <h2 className="mt-1 font-serif text-2xl font-bold text-[#2a1a10]">
              {title}
            </h2>
            {description && (
              <p className="mt-1 text-xs text-[#6b5d52]">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[#e2d6c8] bg-white text-[#3b2213] transition-colors hover:bg-[#f6f0e9]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-7 overflow-y-auto px-6 py-5">
            {/* ------backend error */}
            {errorMessage && (
              <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                <TriangleAlert className="mt-px h-4 w-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* -------------step 1: name */}
            <section className="space-y-4">
              <SectionTitle title="Entity Identification" step="Step 1 of 3" />
              <Field label="Supplier Name" required>
                <input
                  type="text"
                  required
                  autoFocus
                  value={form.name}
                  onChange={handleChange("name")}
                  placeholder="e.g. Bengal Teak Traders Ltd."
                  className={inputClass}
                />
              </Field>
            </section>

            {/* -------------step 2: phone, email, address */}
            <section className="space-y-4">
              <SectionTitle title="Contact & Logistics" step="Step 2 of 3" />
              <Field
                label="Phone Number"
                required
                hint="Primary contact number for this supplier."
              >
                <div className="flex">
                  <span className="inline-flex items-center rounded-l-md border border-r-0 border-[#ddd0c1] bg-[#f6f0e9] px-3 font-mono text-xs font-semibold text-[#5a3e2b]">
                    BD
                  </span>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={handleChange("phone")}
                    placeholder="01712-345678"
                    className={`${inputClass} rounded-l-none font-mono`}
                  />
                </div>
              </Field>
              <Field label="Email Address" optional>
                <input
                  type="email"
                  value={form.email}
                  onChange={handleChange("email")}
                  placeholder="e.g. orders@supplier.com.bd"
                  className={inputClass}
                />
              </Field>
              <Field label="Factory / Office Address" optional>
                <textarea
                  rows={3}
                  value={form.address}
                  onChange={handleChange("address")}
                  placeholder="Road/Pier number, Upazila/Thana, District (e.g. Khatunganj Timber Market, Chattogram)"
                  className={`${inputClass} resize-none`}
                />
              </Field>
            </section>

            {/* -------------step 3: status */}
            <section className="space-y-4">
              <SectionTitle title="Status" step="Step 3 of 3" />
              <div className="flex items-center justify-between rounded-lg border border-[#ece4da] bg-[#fbf8f4] px-4 py-3">
                <div>
                  <p className="text-xs font-semibold text-[#2a1a10]">
                    Operational Status
                  </p>
                  <p className="text-[11px] text-[#8a7b6f]">
                    Inactive suppliers can&apos;t be used for new orders.
                  </p>
                </div>
                <div className="flex rounded-md border border-[#e2d6c8] bg-white p-0.5">
                  {["ACTIVE", "INACTIVE"].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({ ...prev, status: value }))
                      }
                      className={`cursor-pointer rounded px-3 py-1 font-mono text-[10px] font-semibold tracking-wider transition-colors ${
                        form.status === value
                          ? "bg-[#3b2213] text-white"
                          : "text-[#6b5d52] hover:bg-[#f6f0e9]"
                      }`}
                    >
                      {value}
                    </button>
                  ))}
                </div>
              </div>
            </section>
          </div>

          {/* ------cancel and save */}
          <div className="flex items-center justify-between gap-3 border-t border-[#ece4da] bg-[#fbf8f4] px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-md border border-[#e2d6c8] bg-white px-4 py-2 text-sm font-semibold text-[#3b2213] transition-colors hover:bg-[#f6f0e9]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#3b2213] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#4d2e1a] disabled:opacity-50"
            >
              {!isPending && <Check className="h-4 w-4" />}
              {isPending ? pendingLabel : submitLabel}
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
};

export default SupplierFormPanel;
