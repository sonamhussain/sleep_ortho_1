import { createFileRoute } from "@tanstack/react-router";
import prisma from "@/backend/db";
import { logAuditAction } from "@/backend/audit";
import { requireAdmin, isAuthResponse } from "@/backend/auth-guard";

export const Route = createFileRoute("/api/discounts/$id")({
  server: {
    handlers: {
      /** PUT /api/discounts/:id — admin only. */
      PUT: async ({ request, params }) => {
        const auth = requireAdmin();
        if (isAuthResponse(auth)) return auth;

        const existing = await prisma.discount.findUnique({ where: { id: params.id } });
        if (!existing) return Response.json({ error: "Discount not found" }, { status: 404 });

        let body: {
          value?: number;
          minOrderValue?: number | null;
          maxDiscount?: number | null;
          usageLimit?: number | null;
          startDate?: string;
          endDate?: string;
          isActive?: boolean;
        };
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: "Invalid request body" }, { status: 400 });
        }

        const updated = await prisma.discount.update({
          where: { id: params.id },
          data: {
            value: body.value ?? existing.value,
            minOrderValue: body.minOrderValue !== undefined ? body.minOrderValue : existing.minOrderValue,
            maxDiscount: body.maxDiscount !== undefined ? body.maxDiscount : existing.maxDiscount,
            usageLimit: body.usageLimit !== undefined ? body.usageLimit : existing.usageLimit,
            startDate: body.startDate ? new Date(body.startDate) : existing.startDate,
            endDate: body.endDate ? new Date(body.endDate) : existing.endDate,
            isActive: body.isActive ?? existing.isActive,
          },
        });

        await logAuditAction({
          action: "DISCOUNT_UPDATED",
          entityType: "Discount",
          entityId: updated.id,
          adminEmail: auth.email,
          adminRole: auth.role,
          previousValues: { value: existing.value, isActive: existing.isActive },
          newValues: { value: updated.value, isActive: updated.isActive },
        });

        return Response.json(updated);
      },

      /** DELETE /api/discounts/:id — admin only. */
      DELETE: async ({ params }) => {
        const auth = requireAdmin();
        if (isAuthResponse(auth)) return auth;

        const existing = await prisma.discount.findUnique({ where: { id: params.id } });
        if (!existing) return Response.json({ error: "Discount not found" }, { status: 404 });

        await prisma.discount.delete({ where: { id: params.id } });

        await logAuditAction({
          action: "DISCOUNT_DELETED",
          entityType: "Discount",
          entityId: existing.id,
          adminEmail: auth.email,
          adminRole: auth.role,
          previousValues: { code: existing.code },
        });

        return Response.json({ success: true });
      },
    },
  },
});
