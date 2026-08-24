import { createFileRoute } from "@tanstack/react-router";
import prisma from "@/backend/db";
import { logAuditAction } from "@/backend/audit";
import { requireAdmin, isAuthResponse } from "@/backend/auth-guard";

export const Route = createFileRoute("/api/hero-images/$id")({
  server: {
    handlers: {
      /** PUT /api/hero-images/:id — admin only. */
      PUT: async ({ request, params }) => {
        const auth = requireAdmin();
        if (isAuthResponse(auth)) return auth;

        const existing = await prisma.heroImage.findUnique({ where: { id: params.id } });
        if (!existing) return Response.json({ error: "Hero image not found" }, { status: 404 });

        let body: {
          imageUrl?: string;
          altText?: string;
          displayOrder?: number;
          startDate?: string | null;
          endDate?: string | null;
          isActive?: boolean;
        };
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: "Invalid request body" }, { status: 400 });
        }

        const updated = await prisma.heroImage.update({
          where: { id: params.id },
          data: {
            imageUrl: body.imageUrl ?? existing.imageUrl,
            altText: body.altText ?? existing.altText,
            displayOrder: body.displayOrder ?? existing.displayOrder,
            startDate: body.startDate === undefined ? existing.startDate : body.startDate ? new Date(body.startDate) : null,
            endDate: body.endDate === undefined ? existing.endDate : body.endDate ? new Date(body.endDate) : null,
            isActive: body.isActive ?? existing.isActive,
          },
        });

        await logAuditAction({
          action: "HERO_IMAGE_UPDATED",
          entityType: "HeroImage",
          entityId: updated.id,
          adminEmail: auth.email,
          adminRole: auth.role,
        });

        return Response.json(updated);
      },

      /** DELETE /api/hero-images/:id — admin only. */
      DELETE: async ({ params }) => {
        const auth = requireAdmin();
        if (isAuthResponse(auth)) return auth;

        const existing = await prisma.heroImage.findUnique({ where: { id: params.id } });
        if (!existing) return Response.json({ error: "Hero image not found" }, { status: 404 });

        await prisma.heroImage.delete({ where: { id: params.id } });

        await logAuditAction({
          action: "HERO_IMAGE_DELETED",
          entityType: "HeroImage",
          entityId: existing.id,
          adminEmail: auth.email,
          adminRole: auth.role,
        });

        return Response.json({ success: true });
      },
    },
  },
});
