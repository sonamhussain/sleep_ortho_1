import { createFileRoute } from "@tanstack/react-router";
import prisma from "@/backend/db";
import { logAuditAction } from "@/backend/audit";
import { requireAdmin, isAuthResponse } from "@/backend/auth-guard";
import { validators } from "@/backend/middleware";

export const Route = createFileRoute("/api/advertisements")({
  server: {
    handlers: {
      /**
       * GET /api/advertisements?placement=hero|homepage|... — public shows
       * only active ads within their scheduled window. admin=true (requires
       * an admin session) returns everything.
       */
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const wantsAdmin = url.searchParams.get("admin") === "true";
        const placement = url.searchParams.get("placement");

        if (wantsAdmin) {
          const auth = requireAdmin();
          if (isAuthResponse(auth)) return auth;
          const ads = await prisma.advertisement.findMany({ orderBy: { displayOrder: "asc" } });
          return Response.json({ advertisements: ads });
        }

        const now = new Date();
        const ads = await prisma.advertisement.findMany({
          where: {
            isActive: true,
            startDate: { lte: now },
            endDate: { gte: now },
            ...(placement ? { placement } : {}),
          },
          orderBy: { displayOrder: "asc" },
        });
        return Response.json({ advertisements: ads });
      },

      /** POST /api/advertisements — admin only. */
      POST: async ({ request }) => {
        const auth = requireAdmin();
        if (isAuthResponse(auth)) return auth;

        let body: {
          title?: string;
          subtitle?: string;
          cta?: string;
          ctaUrl?: string;
          imageUrl?: string;
          placement?: string;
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

        if (!body.title || !body.cta || !body.ctaUrl || !body.imageUrl || !body.placement || !body.startDate || !body.endDate) {
          return Response.json(
            { error: "title, cta, ctaUrl, imageUrl, placement, startDate, and endDate are required" },
            { status: 400 }
          );
        }
        if (!body.ctaUrl.startsWith("/") && !validators.url(body.ctaUrl)) {
          return Response.json({ error: "ctaUrl must be a relative path or valid URL" }, {
            status: 400,
          });
        }

        const ad = await prisma.advertisement.create({
          data: {
            title: validators.sanitizeText(body.title, 150),
            subtitle: body.subtitle ? validators.sanitizeText(body.subtitle, 250) : null,
            cta: validators.sanitizeText(body.cta, 50),
            ctaUrl: body.ctaUrl,
            imageUrl: body.imageUrl,
            placement: body.placement,
            displayOrder: body.displayOrder ?? 0,
            startDate: new Date(body.startDate),
            endDate: new Date(body.endDate),
            isActive: body.isActive ?? true,
            createdBy: auth.email,
          },
        });

        await logAuditAction({
          action: "ADVERTISEMENT_CREATED",
          entityType: "Advertisement",
          entityId: ad.id,
          adminEmail: auth.email,
          adminRole: auth.role,
          newValues: { title: ad.title, placement: ad.placement },
        });

        return Response.json(ad, { status: 201 });
      },
    },
  },
});
