import type { Product as DbProduct } from "@prisma/client";
import type { Product as ViewProduct } from "@/data/products";
import { parseJsonArray } from "./types";

/**
 * Shapes a DB Product row (JSON-array-in-String columns, prices in paise)
 * into the same view model src/data/products.ts's hardcoded catalog used —
 * lets ProductCard / FilterPanel / the mattress pages stay unchanged while
 * the data source moves from a static file to Prisma.
 */
export function toViewProduct(row: DbProduct): ViewProduct {
  const firmnessOptions = parseJsonArray(row.firmness);
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    tagline: row.tagline ?? "",
    description: row.description,
    type: row.type as ViewProduct["type"],
    firmness: (firmnessOptions[0] ?? "Medium") as ViewProduct["firmness"],
    firmnessOptions: firmnessOptions as ViewProduct["firmnessOptions"],
    price: Math.round(row.basePrice / 100),
    ...(row.compareAtPrice ? { compareAt: Math.round(row.compareAtPrice / 100) } : {}),
    rating: row.rating,
    reviews: row.reviewCount,
    images: parseJsonArray(row.images),
    sizes: parseJsonArray(row.sizes) as ViewProduct["sizes"],
    positions: parseJsonArray(row.positions),
    features: parseJsonArray(row.features),
    brand: row.brand,
    ...(row.isNewArrival ? { badge: "New" } : {}),
    newArrival: row.isNewArrival,
    featuredRank: row.displayOrder,
    materials: row.materials,
    dimensions: row.dimensions,
  };
}

/** Admin-facing shape: raw pricing (paise) + inventory/visibility fields the storefront never needs. */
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

export function toAdminProduct(row: DbProduct): AdminProduct {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    type: row.type,
    basePrice: row.basePrice,
    salePrice: row.salePrice,
    compareAtPrice: row.compareAtPrice,
    images: parseJsonArray(row.images),
    inventory: row.inventory,
    isActive: row.isActive,
    isFeatured: row.isFeatured,
    isNewArrival: row.isNewArrival,
    isMidRange: row.isMidRange,
    displayOrder: row.displayOrder,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

/** Full admin edit-form shape — every field, arrays parsed, prices in paise. */
export function toAdminProductDetail(row: DbProduct) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    tagline: row.tagline,
    type: row.type,
    firmness: parseJsonArray(row.firmness),
    sizes: parseJsonArray(row.sizes),
    positions: parseJsonArray(row.positions),
    features: parseJsonArray(row.features),
    basePrice: row.basePrice,
    salePrice: row.salePrice,
    compareAtPrice: row.compareAtPrice,
    images: parseJsonArray(row.images),
    materials: row.materials,
    dimensions: row.dimensions,
    brand: row.brand,
    inventory: row.inventory,
    isFeatured: row.isFeatured,
    isNewArrival: row.isNewArrival,
    isMidRange: row.isMidRange,
    isActive: row.isActive,
    displayOrder: row.displayOrder,
  };
}

export interface ProductWriteInput {
  name: string;
  slug: string;
  description: string;
  tagline?: string;
  type: string;
  firmness: string[];
  sizes: string[];
  positions?: string[];
  basePrice: number;
  salePrice?: number | null;
  compareAtPrice?: number | null;
  images: string[];
  features: string[];
  materials: string;
  dimensions: string;
  brand?: string;
  inventory?: number;
  isFeatured?: boolean;
  isNewArrival?: boolean;
  isMidRange?: boolean;
  isActive?: boolean;
  displayOrder?: number;
}

/** Every field optional and explicitly `| undefined` (Partial<T> alone isn't enough under exactOptionalPropertyTypes). */
type LooseProductInput = { [K in keyof ProductWriteInput]?: ProductWriteInput[K] | undefined };

/** Validate + coerce an admin-submitted product payload. Throws on bad input. */
export function parseProductInput(body: unknown, opts: { partial: boolean }): LooseProductInput {
  if (typeof body !== "object" || body === null) throw new Error("Invalid request body");
  const b = body as Record<string, unknown>;

  const asStringArray = (v: unknown): string[] | undefined => {
    if (v === undefined) return undefined;
    if (!Array.isArray(v)) throw new Error("Expected an array");
    return v.map((x) => String(x));
  };
  const asString = (v: unknown, field: string): string | undefined => {
    if (v === undefined) return undefined;
    if (typeof v !== "string") throw new Error(`${field} must be a string`);
    return v;
  };
  const asNumber = (v: unknown, field: string): number | undefined => {
    if (v === undefined || v === null) return undefined;
    const n = Number(v);
    if (!Number.isFinite(n)) throw new Error(`${field} must be a number`);
    return n;
  };
  const asBoolean = (v: unknown): boolean | undefined => (v === undefined ? undefined : Boolean(v));

  const out: LooseProductInput = {
    name: asString(b["name"], "name"),
    slug: asString(b["slug"], "slug")?.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-"),
    description: asString(b["description"], "description"),
    tagline: asString(b["tagline"], "tagline"),
    type: asString(b["type"], "type"),
    firmness: asStringArray(b["firmness"]),
    sizes: asStringArray(b["sizes"]),
    positions: asStringArray(b["positions"]),
    basePrice: asNumber(b["basePrice"], "basePrice"),
    salePrice: asNumber(b["salePrice"], "salePrice") ?? null,
    compareAtPrice: asNumber(b["compareAtPrice"], "compareAtPrice") ?? null,
    images: asStringArray(b["images"]),
    features: asStringArray(b["features"]),
    materials: asString(b["materials"], "materials"),
    dimensions: asString(b["dimensions"], "dimensions"),
    brand: asString(b["brand"], "brand"),
    inventory: asNumber(b["inventory"], "inventory"),
    isFeatured: asBoolean(b["isFeatured"]),
    isNewArrival: asBoolean(b["isNewArrival"]),
    isMidRange: asBoolean(b["isMidRange"]),
    isActive: asBoolean(b["isActive"]),
    displayOrder: asNumber(b["displayOrder"], "displayOrder"),
  };

  if (!opts.partial) {
    const required: (keyof ProductWriteInput)[] = [
      "name",
      "slug",
      "description",
      "type",
      "basePrice",
    ];
    for (const field of required) {
      if (out[field] === undefined || out[field] === null || out[field] === "") {
        throw new Error(`Missing required field: ${field}`);
      }
    }
    if (out.basePrice! <= 0 || !Number.isInteger(out.basePrice)) {
      throw new Error("basePrice must be a positive integer (paise)");
    }
  }

  return out;
}
