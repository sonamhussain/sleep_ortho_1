import { createFileRoute } from "@tanstack/react-router";
import prisma from "@/backend/db";
import { logAuditAction } from "@/backend/audit";
import { requireAdmin, isAuthResponse } from "@/backend/auth-guard";

export const Route = createFileRoute("/api/offers/$id")({
  server: {
    handlers: {
      /** PUT /api/offers/:id — admin only. */
      PUT: async ({ request, params }) => {
        const auth = requireAdmin();
        if (isAuthResponse(auth)) return auth;

        const existing = await prisma.offer.findUnique({ where: { id: params.id } });
        if (!existing) return Response.json({ error: "Offer not found" }, { status: 404 });

        let body: {
          name?: string;
          description?: string;
          value?: number;
          startDate?: string;
          endDate?: string;
          isActive?: boolean;
          displayOrder?: number;
        };
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: "Invalid request body" }, { status: 400 });
        }

        const updated = await prisma.offer.update({
          where: { id: params.id },
          data: {
            name: body.name ?? existing.name,
            description: body.description ?? existing.description,
            value: body.value ?? existing.value,
            startDate: body.startDate ? new Date(body.startDate) : existing.startDate,
            endDate: body.endDate ? new Date(body.endDate) : existing.endDate,
            isActive: body.isActive ?? existing.isActive,
            displayOrder: body.displayOrder ?? existing.displayOrder,
          },
        });

        await logAuditAction({
          action: "OFFER_UPDATED",
          entityType: "Offer",
          entityId: updated.id,
          adminEmail: auth.email,
          adminRole: auth.role,
        });

        return Response.json(updated);
      },

      /** DELETE /api/offers/:id — admin only. */
      DELETE: async ({ params }) => {
        const auth = requireAdmin();
        if (isAuthResponse(auth)) return auth;

        const existing = await prisma.offer.findUnique({ where: { id: params.id } });
        if (!existing) return Response.json({ error: "Offer not found" }, { status: 404 });

        await prisma.offer.delete({ where: { id: params.id } });

        await logAuditAction({
          action: "OFFER_DELETED",
          entityType: "Offer",
          entityId: existing.id,
          adminEmail: auth.email,
          adminRole: auth.role,
          previousValues: { name: existing.name },
        });

        return Response.json({ success: true });
      },
    },
  },
});
