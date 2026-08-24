import { createFileRoute } from "@tanstack/react-router";
import type { Prisma } from "@prisma/client";
import prisma from "@/backend/db";
import { logAuditAction } from "@/backend/audit";
import { requireAdmin, isAuthResponse } from "@/backend/auth-guard";
import { rateLimitGuard } from "@/backend/rateLimit";
import { toViewProduct, toAdminProduct, parseProductInput } from "@/backend/serializers";
import { toJsonArray } from "@/backend/types";

export const Route = createFileRoute("/api/products")({
  server: {
    handlers: {
      /**
       * GET /api/products?featured=true|newArrival=true|midRange=true&skip=&take=
       * Public by default — returns the ProductCard-ready view shape (arrays
       * parsed out of the JSON-string columns). Pass admin=true (requires an
       * admin session) for the raw admin-management shape, including
       * inactive products, inventory, and paise pricing.
       */
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const wantsAdmin = url.searchParams.get("admin") === "true";

        if (wantsAdmin) {
          const auth = requireAdmin();
          if (isAuthResponse(auth)) return auth;
        } else {
          const limited = rateLimitGuard(request, "API_RELAXED", "products-list");
          if (limited) return limited;
        }

        const isFeatured = url.searchParams.get("featured") === "true";
        const isNewArrival = url.searchParams.get("newArrival") === "true";
        const isMidRange = url.searchParams.get("midRange") === "true";
        const skip = Math.max(0, parseInt(url.searchParams.get("skip") || "0") || 0);
        const take = Math.min(100, Math.max(1, parseInt(url.searchParams.get("take") || "50") || 50));

        const where: Prisma.ProductWhereInput = wantsAdmin ? {} : { isActive: true };
        if (isFeatured) where.isFeatured = true;
        if (isNewArrival) where.isNewArrival = true;
        if (isMidRange) where.isMidRange = true;

        const orderBy: Prisma.ProductOrderByWithRelationInput[] = isFeatured
          ? [{ displayOrder: "asc" }, { createdAt: "desc" }]
          : [{ createdAt: "desc" }];

        const [rows, total] = await Promise.all([
          prisma.product.findMany({ where, skip, take, orderBy }),
          prisma.product.count({ where }),
        ]);

        return Response.json({
          products: wantsAdmin ? rows.map(toAdminProduct) : rows.map(toViewProduct),
          total,
        });
      },

      /** POST /api/products — create a product. Admin only. */
      POST: async ({ request }) => {
        const auth = requireAdmin();
        if (isAuthResponse(auth)) return auth;

        let input;
        try {
          const body = await request.json();
          input = parseProductInput(body, { partial: false });
        } catch (error) {
          return Response.json(
            { error: error instanceof Error ? error.message : "Invalid request body" },
            { status: 400 }
          );
        }

        const existingSlug = await prisma.product.findUnique({ where: { slug: input.slug! } });
        if (existingSlug) {
          return Response.json({ error: "A product with this slug already exists" }, { status: 409 });
        }

        const product = await prisma.product.create({
          data: {
            name: input.name!,
            slug: input.slug!,
            description: input.description!,
            tagline: input.tagline ?? null,
            type: input.type!,
            firmness: toJsonArray(input.firmness ?? []),
            sizes: toJsonArray(input.sizes ?? []),
            positions: toJsonArray(input.positions ?? []),
            basePrice: input.basePrice!,
            salePrice: input.salePrice ?? null,
            compareAtPrice: input.compareAtPrice ?? null,
            images: toJsonArray(input.images ?? []),
            features: toJsonArray(input.features ?? []),
            materials: input.materials ?? "",
            dimensions: input.dimensions ?? "",
            brand: input.brand || "Sleep Ortho",
            inventory: input.inventory ?? 0,
            isFeatured: input.isFeatured ?? false,
            isNewArrival: input.isNewArrival ?? false,
            isMidRange: input.isMidRange ?? false,
            displayOrder: input.displayOrder ?? 0,
            createdBy: auth.email,
          },
        });

        await logAuditAction({
          action: "PRODUCT_CREATED",
          entityType: "Product",
          entityId: product.id,
          adminEmail: auth.email,
          adminRole: auth.role,
          newValues: { name: product.name, slug: product.slug, basePrice: product.basePrice },
        });

        return Response.json(toViewProduct(product), { status: 201 });
      },
    },
  },
});
