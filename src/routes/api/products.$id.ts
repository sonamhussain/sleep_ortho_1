import { createFileRoute } from "@tanstack/react-router";
import prisma from "@/backend/db";
import { logAuditAction } from "@/backend/audit";
import { requireAdmin, isAuthResponse } from "@/backend/auth-guard";
import { rateLimitGuard } from "@/backend/rateLimit";
import { toViewProduct, toAdminProductDetail, parseProductInput } from "@/backend/serializers";
import { toJsonArray } from "@/backend/types";

export const Route = createFileRoute("/api/products/$id")({
  server: {
    handlers: {
      /**
       * GET /api/products/:idOrSlug — public by default. Pass admin=true
       * (requires an admin session) for the full raw edit-form shape,
       * including inactive products.
       */
      GET: async ({ request, params }) => {
        const url = new URL(request.url);
        const wantsAdmin = url.searchParams.get("admin") === "true";

        if (wantsAdmin) {
          const auth = requireAdmin();
          if (isAuthResponse(auth)) return auth;
        } else {
          const limited = rateLimitGuard(request, "API_RELAXED", "products-detail");
          if (limited) return limited;
        }

        const product = await prisma.product.findFirst({
          where: { OR: [{ id: params.id }, { slug: params.id }] },
        });
        if (!product || (!wantsAdmin && !product.isActive)) {
          return Response.json({ error: "Product not found" }, { status: 404 });
        }
        return Response.json(wantsAdmin ? toAdminProductDetail(product) : toViewProduct(product));
      },

      /** PUT /api/products/:id — update. Admin only. */
      PUT: async ({ request, params }) => {
        const auth = requireAdmin();
        if (isAuthResponse(auth)) return auth;

        const existing = await prisma.product.findUnique({ where: { id: params.id } });
        if (!existing) return Response.json({ error: "Product not found" }, { status: 404 });

        let input;
        try {
          const body = await request.json();
          input = parseProductInput(body, { partial: true });
        } catch (error) {
          return Response.json(
            { error: error instanceof Error ? error.message : "Invalid request body" },
            { status: 400 }
          );
        }

        const updated = await prisma.product.update({
          where: { id: params.id },
          data: {
            name: input.name ?? existing.name,
            description: input.description ?? existing.description,
            tagline: input.tagline ?? existing.tagline,
            type: input.type ?? existing.type,
            firmness: input.firmness ? toJsonArray(input.firmness) : existing.firmness,
            sizes: input.sizes ? toJsonArray(input.sizes) : existing.sizes,
            positions: input.positions ? toJsonArray(input.positions) : existing.positions,
            basePrice: input.basePrice ?? existing.basePrice,
            salePrice: input.salePrice !== undefined ? input.salePrice : existing.salePrice,
            compareAtPrice:
              input.compareAtPrice !== undefined ? input.compareAtPrice : existing.compareAtPrice,
            images: input.images ? toJsonArray(input.images) : existing.images,
            features: input.features ? toJsonArray(input.features) : existing.features,
            materials: input.materials ?? existing.materials,
            dimensions: input.dimensions ?? existing.dimensions,
            brand: input.brand ?? existing.brand,
            inventory: input.inventory ?? existing.inventory,
            isFeatured: input.isFeatured ?? existing.isFeatured,
            isNewArrival: input.isNewArrival ?? existing.isNewArrival,
            isMidRange: input.isMidRange ?? existing.isMidRange,
            isActive: input.isActive ?? existing.isActive,
            displayOrder: input.displayOrder ?? existing.displayOrder,
          },
        });

        // Distinguish a plain edit from a price/discount change so the audit
        // trail reads as "PRICE_CHANGED" the way section 7 asks for.
        const priceChanged =
          updated.basePrice !== existing.basePrice || updated.salePrice !== existing.salePrice;

        await logAuditAction({
          action: priceChanged ? "PRODUCT_PRICE_CHANGED" : "PRODUCT_UPDATED",
          entityType: "Product",
          entityId: updated.id,
          adminEmail: auth.email,
          adminRole: auth.role,
          previousValues: { basePrice: existing.basePrice, salePrice: existing.salePrice },
          newValues: { basePrice: updated.basePrice, salePrice: updated.salePrice },
        });

        return Response.json(toViewProduct(updated));
      },

      /** DELETE /api/products/:id — admin only. */
      DELETE: async ({ params }) => {
        const auth = requireAdmin();
        if (isAuthResponse(auth)) return auth;

        const existing = await prisma.product.findUnique({ where: { id: params.id } });
        if (!existing) return Response.json({ error: "Product not found" }, { status: 404 });

        await prisma.product.delete({ where: { id: params.id } });

        await logAuditAction({
          action: "PRODUCT_DELETED",
          entityType: "Product",
          entityId: existing.id,
          adminEmail: auth.email,
          adminRole: auth.role,
          previousValues: { name: existing.name, slug: existing.slug },
        });

        return Response.json({ success: true });
      },
    },
  },
});
