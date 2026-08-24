import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { useCreateProduct, useUpdateProduct, type ProductPayload } from "@/hooks/useProducts";
import { TYPES, FIRMNESS, SIZES, SLEEP_POSITIONS, FEATURES } from "@/data/products";

export interface ProductFormValues {
  name: string;
  slug: string;
  description: string;
  tagline: string;
  type: string;
  firmness: string[];
  sizes: string[];
  positions: string[];
  features: string[];
  basePrice: string; // rupees, as typed by the admin
  salePrice: string;
  compareAtPrice: string;
  images: string; // newline-separated URLs
  materials: string;
  dimensions: string;
  brand: string;
  inventory: string;
  isFeatured: boolean;
  isNewArrival: boolean;
  isMidRange: boolean;
  isActive: boolean;
  displayOrder: string;
}

const EMPTY: ProductFormValues = {
  name: "",
  slug: "",
  description: "",
  tagline: "",
  type: TYPES[0],
  firmness: [],
  sizes: [],
  positions: [],
  features: [],
  basePrice: "",
  salePrice: "",
  compareAtPrice: "",
  images: "",
  materials: "",
  dimensions: "",
  brand: "Sleep Ortho",
  inventory: "0",
  isFeatured: false,
  isNewArrival: false,
  isMidRange: false,
  isActive: true,
  displayOrder: "0",
};

function CheckboxGroup({
  label,
  options,
  selected,
  onChange,
}: {
  label: string;
  options: readonly string[];
  selected: string[];
  onChange: (next: string[]) => void;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-gray-700">{label}</label>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const active = selected.includes(option);
          return (
            <button
              type="button"
              key={option}
              onClick={() =>
                onChange(active ? selected.filter((o) => o !== option) : [...selected, option])
              }
              className={`rounded-full border px-3 py-1 text-xs ${
                active
                  ? "border-blue-600 bg-blue-50 text-blue-700"
                  : "border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ProductForm({
  mode,
  productId,
  initial,
}: {
  mode: "create" | "edit";
  productId?: string;
  initial?: Partial<ProductFormValues>;
}) {
  const [values, setValues] = useState<ProductFormValues>({ ...EMPTY, ...initial });
  const [submitting, setSubmitting] = useState(false);
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const navigate = useNavigate();

  const set = <K extends keyof ProductFormValues>(key: K, value: ProductFormValues[K]) =>
    setValues((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const rupeesToPaise = (v: string) => (v.trim() === "" ? undefined : Math.round(Number(v) * 100));
      const payload: ProductPayload = {
        name: values.name,
        slug: values.slug,
        description: values.description,
        tagline: values.tagline,
        type: values.type,
        firmness: values.firmness,
        sizes: values.sizes,
        positions: values.positions,
        features: values.features,
        basePrice: rupeesToPaise(values.basePrice) ?? 0,
        salePrice: values.salePrice.trim() === "" ? null : rupeesToPaise(values.salePrice)!,
        compareAtPrice:
          values.compareAtPrice.trim() === "" ? null : rupeesToPaise(values.compareAtPrice)!,
        images: values.images
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        materials: values.materials,
        dimensions: values.dimensions,
        brand: values.brand,
        inventory: values.inventory.trim() === "" ? 0 : parseInt(values.inventory, 10),
        isFeatured: values.isFeatured,
        isNewArrival: values.isNewArrival,
        isMidRange: values.isMidRange,
        isActive: values.isActive,
        displayOrder: values.displayOrder.trim() === "" ? 0 : parseInt(values.displayOrder, 10),
      };

      if (mode === "create") {
        await createProduct(payload);
        toast.success("Product created");
      } else {
        await updateProduct(productId!, payload);
        toast.success("Product updated");
      }
      navigate({ to: "/admin/products" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save product");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-500";
  const labelClass = "mb-1 block text-sm font-medium text-gray-700";

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Name</label>
          <input
            required
            value={values.name}
            onChange={(e) => set("name", e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Slug</label>
          <input
            required
            value={values.slug}
            onChange={(e) => set("slug", e.target.value)}
            placeholder="e.g. cloud-mattress"
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className={labelClass}>Tagline</label>
        <input
          value={values.tagline}
          onChange={(e) => set("tagline", e.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass}>Description</label>
        <textarea
          required
          rows={4}
          value={values.description}
          onChange={(e) => set("description", e.target.value)}
          className={inputClass}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Type</label>
          <select
            value={values.type}
            onChange={(e) => set("type", e.target.value)}
            className={inputClass}
          >
            {TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass}>Brand</label>
          <input
            value={values.brand}
            onChange={(e) => set("brand", e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <CheckboxGroup
        label="Firmness options"
        options={FIRMNESS}
        selected={values.firmness}
        onChange={(v) => set("firmness", v)}
      />
      <CheckboxGroup
        label="Available sizes"
        options={SIZES}
        selected={values.sizes}
        onChange={(v) => set("sizes", v)}
      />
      <CheckboxGroup
        label="Sleep positions"
        options={SLEEP_POSITIONS}
        selected={values.positions}
        onChange={(v) => set("positions", v)}
      />
      <CheckboxGroup
        label="Features"
        options={FEATURES}
        selected={values.features}
        onChange={(v) => set("features", v)}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className={labelClass}>Base price (₹, Queen)</label>
          <input
            required
            type="number"
            min="0"
            value={values.basePrice}
            onChange={(e) => set("basePrice", e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Sale price (₹, optional)</label>
          <input
            type="number"
            min="0"
            value={values.salePrice}
            onChange={(e) => set("salePrice", e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Compare-at price (₹, optional)</label>
          <input
            type="number"
            min="0"
            value={values.compareAtPrice}
            onChange={(e) => set("compareAtPrice", e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className={labelClass}>Image URLs (one per line)</label>
        <textarea
          rows={3}
          value={values.images}
          onChange={(e) => set("images", e.target.value)}
          placeholder="/assets/product-1.jpg"
          className={inputClass}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Materials</label>
          <input
            value={values.materials}
            onChange={(e) => set("materials", e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Dimensions</label>
          <input
            value={values.dimensions}
            onChange={(e) => set("dimensions", e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className={labelClass}>Inventory</label>
          <input
            type="number"
            min="0"
            value={values.inventory}
            onChange={(e) => set("inventory", e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Display order (Featured rail)</label>
          <input
            type="number"
            value={values.displayOrder}
            onChange={(e) => set("displayOrder", e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-6">
        {(
          [
            ["isFeatured", "Featured"],
            ["isNewArrival", "New Arrival"],
            ["isMidRange", "Mid-Range"],
            ["isActive", "Active (visible on storefront)"],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={values[key]}
              onChange={(e) => set(key, e.target.checked)}
            />
            {label}
          </label>
        ))}
      </div>

      <div className="flex gap-3 border-t border-gray-200 pt-6">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-blue-600 px-6 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {submitting ? "Saving..." : mode === "create" ? "Create Product" : "Save Changes"}
        </button>
      </div>
    </form>
  );
}
