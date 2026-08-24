import { createFileRoute } from "@tanstack/react-router";
import prisma from "@/backend/db";
import { logAuditAction } from "@/backend/audit";
import { requireAdmin, isAuthResponse } from "@/backend/auth-guard";
import { validators } from "@/backend/middleware";

export const Route = createFileRoute("/api/hero-images")({
  server: {
    handlers: {
      /**
       * GET /api/hero-images?active=true — public list for the homepage
       * marquee. Only images inside their scheduled start/end window (if
       * set) are returned when active=true. Pass admin=true (requires an
       * admin session) to manage the full set, including inactive ones.
       */
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const wantsAdmin = url.searchParams.get("admin") === "true";

        if (wantsAdmin) {
          const auth = requireAdmin();
          if (isAuthResponse(auth)) return auth;
          const images = await prisma.heroImage.findMany({ orderBy: { displayOrder: "asc" } });
          return Response.json({ images });
        }

        const onlyActive = url.searchParams.get("active") === "true";
        const now = new Date();
        const rows = await prisma.heroImage.findMany({
          where: onlyActive ? { isActive: true } : {},
          orderBy: { displayOrder: "asc" },
        });
        const images = rows.filter((img) => {
          if (onlyActive) {
            if (img.startDate && img.startDate > now) return false;
            if (img.endDate && img.endDate < now) return false;
          }
          return true;
        });

        return Response.json({ images });
      },

      /** POST /api/hero-images — add a marquee slide. Admin only. */
      POST: async ({ request }) => {
        const auth = requireAdmin();
        if (isAuthResponse(auth)) return auth;

        let body: {
          imageUrl?: string;
          altText?: string;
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

        if (!body.imageUrl || !validators.url(body.imageUrl) && !body.imageUrl.startsWith("/")) {
          return Response.json({ error: "imageUrl is required and must be a valid URL or path" }, {
            status: 400,
          });
        }
        if (!body.altText) {
          return Response.json({ error: "altText is required for accessibility" }, { status: 400 });
        }

        const image = await prisma.heroImage.create({
          data: {
            imageUrl: body.imageUrl,
            altText: validators.sanitizeText(body.altText, 200),
            displayOrder: body.displayOrder ?? 0,
            startDate: body.startDate ? new Date(body.startDate) : null,
            endDate: body.endDate ? new Date(body.endDate) : null,
            isActive: body.isActive ?? true,
            createdBy: auth.email,
          },
        });

        await logAuditAction({
          action: "HERO_IMAGE_CREATED",
          entityType: "HeroImage",
          entityId: image.id,
          adminEmail: auth.email,
          adminRole: auth.role,
          newValues: { imageUrl: image.imageUrl },
        });

        return Response.json(image, { status: 201 });
      },
    },
  },
});
