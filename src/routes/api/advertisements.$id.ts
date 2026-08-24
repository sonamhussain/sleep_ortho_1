import { createFileRoute } from "@tanstack/react-router";
import prisma from "@/backend/db";
import { logAuditAction } from "@/backend/audit";
import { requireAdmin, isAuthResponse } from "@/backend/auth-guard";

export const Route = createFileRoute("/api/advertisements/$id")({
  server: {
    handlers: {
      /** PUT /api/advertisements/:id — admin only. */
      PUT: async ({ request, params }) => {
        const auth = requireAdmin();
        if (isAuthResponse(auth)) return auth;

        const existing = await prisma.advertisement.findUnique({ where: { id: params.id } });
        if (!existing) return Response.json({ error: "Advertisement not found" }, { status: 404 });

        let body: {
          title?: string;
          subtitle?: string | null;
          cta?: string;
          ctaUrl?: string;
          imageUrl?: string;
          displayOrder?: number;
          startDate?: string;
          endDate?: string;
          isActive?: boolean;
        };
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: "Invalid request body" }, { status: 400 });
        }

        const updated = await prisma.advertisement.update({
          where: { id: params.id },
          data: {
            title: body.title ?? existing.title,
            subtitle: body.subtitle !== undefined ? body.subtitle : existing.subtitle,
            cta: body.cta ?? existing.cta,
            ctaUrl: body.ctaUrl ?? existing.ctaUrl,
            imageUrl: body.imageUrl ?? existing.imageUrl,
            displayOrder: body.displayOrder ?? existing.displayOrder,
            startDate: body.startDate ? new Date(body.startDate) : existing.startDate,
            endDate: body.endDate ? new Date(body.endDate) : existing.endDate,
            isActive: body.isActive ?? existing.isActive,
          },
        });

        await logAuditAction({
          action: "ADVERTISEMENT_UPDATED",
          entityType: "Advertisement",
          entityId: updated.id,
          adminEmail: auth.email,
          adminRole: auth.role,
        });

        return Response.json(updated);
      },

      /** DELETE /api/advertisements/:id — admin only. */
      DELETE: async ({ params }) => {
        const auth = requireAdmin();
        if (isAuthResponse(auth)) return auth;

        const existing = await prisma.advertisement.findUnique({ where: { id: params.id } });
        if (!existing) return Response.json({ error: "Advertisement not found" }, { status: 404 });

        await prisma.advertisement.delete({ where: { id: params.id } });

        await logAuditAction({
          action: "ADVERTISEMENT_DELETED",
          entityType: "Advertisement",
          entityId: existing.id,
          adminEmail: auth.email,
          adminRole: auth.role,
          previousValues: { title: existing.title },
        });

        return Response.json({ success: true });
      },
    },
  },
});
