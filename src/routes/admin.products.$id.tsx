import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ProductForm, type ProductFormValues } from "@/components/admin/product-form";

export const Route = createFileRoute("/admin/products/$id")({
  component: EditProduct,
});

interface AdminProductDetail {
  id: string;
  slug: string;
  name: string;
  description: string;
  tagline: string | null;
  type: string;
  firmness: string[];
  sizes: string[];
  positions: string[];
  features: string[];
  basePrice: number;
  salePrice: number | null;
  compareAtPrice: number | null;
  images: string[];
  materials: string;
  dimensions: string;
  brand: string;
  inventory: number;
  isFeatured: boolean;
  isNewArrival: boolean;
  isMidRange: boolean;
  isActive: boolean;
  displayOrder: number;
}

function EditProduct() {
  const { id } = Route.useParams();
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-product", id],
    queryFn: async () => {
      const response = await fetch(`/api/products/${id}?admin=true`);
      if (!response.ok) throw new Error("Failed to load product");
      return response.json() as Promise<AdminProductDetail>;
    },
  });

  return (
    <div className="p-6 lg:p-10">
      <div className="mb-10">
        <h1 className="text-3xl font-bold">Edit Product</h1>
        <p className="text-gray-600">{data?.name ?? "Loading..."}</p>
      </div>

      {isLoading ? (
        <p className="text-gray-600">Loading...</p>
      ) : error || !data ? (
        <p className="text-red-600">Failed to load product.</p>
      ) : (
        <ProductForm
          mode="edit"
          productId={data.id}
          initial={toFormValues(data)}
        />
      )}
    </div>
  );
}

function toFormValues(p: AdminProductDetail): Partial<ProductFormValues> {
  return {
    name: p.name,
    slug: p.slug,
    description: p.description,
    tagline: p.tagline ?? "",
    type: p.type,
    firmness: p.firmness,
    sizes: p.sizes,
    positions: p.positions,
    features: p.features,
    basePrice: (p.basePrice / 100).toString(),
    salePrice: p.salePrice ? (p.salePrice / 100).toString() : "",
    compareAtPrice: p.compareAtPrice ? (p.compareAtPrice / 100).toString() : "",
    images: p.images.join("\n"),
    materials: p.materials,
    dimensions: p.dimensions,
    brand: p.brand,
    inventory: p.inventory.toString(),
    isFeatured: p.isFeatured,
    isNewArrival: p.isNewArrival,
    isMidRange: p.isMidRange,
    isActive: p.isActive,
    displayOrder: p.displayOrder.toString(),
  };
}
