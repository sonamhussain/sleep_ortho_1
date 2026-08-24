import { createFileRoute } from "@tanstack/react-router";
import prisma from "@/backend/db";
import { logAuditAction } from "@/backend/audit";
import { requireAdmin, isAuthResponse } from "@/backend/auth-guard";

export const Route = createFileRoute("/api/offers")({
  server: {
    handlers: {
      /**
       * GET /api/offers — public shows only active offers within their
       * date window (for a homepage/PLP promo strip). Pass admin=true
       * (requires an admin session) for the full list.
       */
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const wantsAdmin = url.searchParams.get("admin") === "true";

        if (wantsAdmin) {
          const auth = requireAdmin();
          if (isAuthResponse(auth)) return auth;
          const offers = await prisma.offer.findMany({ orderBy: { displayOrder: "asc" } });
          return Response.json({ offers });
        }

        const now = new Date();
        const offers = await prisma.offer.findMany({
          where: { isActive: true, startDate: { lte: now }, endDate: { gte: now } },
          orderBy: { displayOrder: "asc" },
        });
        return Response.json({ offers });
      },

      /** POST /api/offers — create a promotional offer. Admin only. */
      POST: async ({ request }) => {
        const auth = requireAdmin();
        if (isAuthResponse(auth)) return auth;

        let body: {
          name?: string;
          description?: string;
          type?: string;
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

        if (!body.name || !body.description || !body.type || body.value === undefined || !body.startDate || !body.endDate) {
          return Response.json(
            { error: "name, description, type, value, startDate, and endDate are required" },
            { status: 400 }
          );
        }

        const offer = await prisma.offer.create({
          data: {
            name: body.name,
            description: body.description,
            type: body.type,
            value: body.value,
            startDate: new Date(body.startDate),
            endDate: new Date(body.endDate),
            isActive: body.isActive ?? true,
            displayOrder: body.displayOrder ?? 0,
            createdBy: auth.email,
          },
        });

        await logAuditAction({
          action: "OFFER_CREATED",
          entityType: "Offer",
          entityId: offer.id,
          adminEmail: auth.email,
          adminRole: auth.role,
          newValues: { name: offer.name, value: offer.value },
        });

        return Response.json(offer, { status: 201 });
      },
    },
  },
});
