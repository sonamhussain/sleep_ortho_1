import { createFileRoute } from "@tanstack/react-router";
import prisma from "@/backend/db";
import { logAuditAction } from "@/backend/audit";
import { requireAdmin, isAuthResponse } from "@/backend/auth-guard";

export const Route = createFileRoute("/api/discounts")({
  server: {
    handlers: {
      /** GET /api/discounts — admin only. */
      GET: async () => {
        const auth = requireAdmin();
        if (isAuthResponse(auth)) return auth;

        const discounts = await prisma.discount.findMany({ orderBy: { createdAt: "desc" } });
        return Response.json({ discounts });
      },

      /**
       * POST /api/discounts — create a discount code. Admin only.
       * Discount math (percentage/fixed, min order, max cap) is always
       * recomputed server-side at checkout (src/routes/api/orders.ts) —
       * nothing here is trusted from the client at redemption time.
       */
      POST: async ({ request }) => {
        const auth = requireAdmin();
        if (isAuthResponse(auth)) return auth;

        let body: {
          code?: string;
          type?: string;
          value?: number;
          minOrderValue?: number;
          maxDiscount?: number;
          usageLimit?: number;
          perUserLimit?: number;
          startDate?: string;
          endDate?: string;
          isActive?: boolean;
        };
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: "Invalid request body" }, { status: 400 });
        }

        if (!body.code || !body.type || body.value === undefined || !body.startDate || !body.endDate) {
          return Response.json(
            { error: "code, type, value, startDate, and endDate are required" },
            { status: 400 }
          );
        }
        if (!["percentage", "fixed_amount"].includes(body.type)) {
          return Response.json({ error: "type must be 'percentage' or 'fixed_amount'" }, {
            status: 400,
          });
        }
        if (body.type === "percentage" && (body.value < 0 || body.value > 100)) {
          return Response.json({ error: "Percentage value must be between 0 and 100" }, {
            status: 400,
          });
        }

        const existing = await prisma.discount.findUnique({ where: { code: body.code } });
        if (existing) {
          return Response.json({ error: "A discount with this code already exists" }, {
            status: 409,
          });
        }

        const discount = await prisma.discount.create({
          data: {
            code: body.code.trim().toUpperCase(),
            type: body.type,
            value: body.value,
            minOrderValue: body.minOrderValue ?? null,
            maxDiscount: body.maxDiscount ?? null,
            usageLimit: body.usageLimit ?? null,
            perUserLimit: body.perUserLimit ?? 1,
            startDate: new Date(body.startDate),
            endDate: new Date(body.endDate),
            isActive: body.isActive ?? true,
            createdBy: auth.email,
          },
        });

        await logAuditAction({
          action: "DISCOUNT_CREATED",
          entityType: "Discount",
          entityId: discount.id,
          adminEmail: auth.email,
          adminRole: auth.role,
          newValues: { code: discount.code, type: discount.type, value: discount.value },
        });

        return Response.json(discount, { status: 201 });
      },
    },
  },
});
