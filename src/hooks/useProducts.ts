import { useQuery } from "@tanstack/react-query";
import type { Product } from "@/data/products";

interface UseProductsOptions {
  featured?: boolean;
  newArrival?: boolean;
  midRange?: boolean;
  skip?: number;
  take?: number;
}

/** Fetch products from the database (falls back to an empty list on error). */
export function useProducts(options: UseProductsOptions = {}) {
  const params = new URLSearchParams();

  if (options.featured) params.append("featured", "true");
  if (options.newArrival) params.append("newArrival", "true");
  if (options.midRange) params.append("midRange", "true");
  if (options.skip) params.append("skip", options.skip.toString());
  if (options.take) params.append("take", options.take.toString());

  return useQuery({
    queryKey: ["products", options],
    queryFn: async () => {
      const response = await fetch(`/api/products?${params.toString()}`);
      if (!response.ok) {
        throw new Error("Failed to fetch products");
      }
      return response.json() as Promise<{
        products: Product[];
        total: number;
      }>;
    },
  });
}

export interface AdminProduct {
  id: string;
  slug: string;
  name: string;
  type: string;
  basePrice: number;
  salePrice: number | null;
  compareAtPrice: number | null;
  images: string[];
  inventory: number;
  isActive: boolean;
  isFeatured: boolean;
  isNewArrival: boolean;
  isMidRange: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

/** Admin product listing — raw pricing/inventory/visibility, session-gated server-side. */
export function useAdminProducts(options: { skip?: number; take?: number } = {}) {
  const params = new URLSearchParams({ admin: "true" });
  if (options.skip) params.append("skip", options.skip.toString());
  if (options.take) params.append("take", options.take.toString());

  return useQuery({
    queryKey: ["admin-products", options],
    queryFn: async () => {
      const response = await fetch(`/api/products?${params.toString()}`);
      if (!response.ok) throw new Error("Failed to fetch products");
      return response.json() as Promise<{ products: AdminProduct[]; total: number }>;
    },
  });
}

/** Fetch a single product by slug or id. */
export function useProduct(slug: string) {
  return useQuery({
    queryKey: ["product", slug],
    queryFn: async () => {
      const response = await fetch(`/api/products/${slug}`);
      if (!response.ok) {
        throw new Error("Product not found");
      }
      return response.json() as Promise<Product>;
    },
    enabled: !!slug,
  });
}

export type ProductPayload = Partial<{
  name: string;
  slug: string;
  description: string;
  tagline: string;
  type: string;
  firmness: string[];
  sizes: string[];
  positions: string[];
  basePrice: number;
  salePrice: number | null;
  compareAtPrice: number | null;
  images: string[];
  features: string[];
  materials: string;
  dimensions: string;
  brand: string;
  inventory: number;
  isFeatured: boolean;
  isNewArrival: boolean;
  isMidRange: boolean;
  isActive: boolean;
  displayOrder: number;
}>;

/** Create a new product (admin — server enforces the session role). */
export function useCreateProduct() {
  return async (data: ProductPayload) => {
    const response = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.error || "Failed to create product");
    }
    return response.json() as Promise<Product>;
  };
}

/** Update a product (admin — server enforces the session role). */
export function useUpdateProduct() {
  return async (id: string, data: ProductPayload) => {
    const response = await fetch(`/api/products/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.error || "Failed to update product");
    }
    return response.json() as Promise<Product>;
  };
}

/** Delete a product (admin — server enforces the session role). */
export function useDeleteProduct() {
  return async (id: string) => {
    const response = await fetch(`/api/products/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.error || "Failed to delete product");
    }
  };
}
