import { createFileRoute } from "@tanstack/react-router";
import prisma from "@/backend/db";
import { logAuditAction } from "@/backend/audit";
import { requireAdmin, isAuthResponse } from "@/backend/auth-guard";
import { validators } from "@/backend/middleware";

export const Route = createFileRoute("/api/reviews/$id")({
  server: {
    handlers: {
      /** PUT /api/reviews/:id — approve or reject. Admin only. */
      PUT: async ({ request, params }) => {
        const auth = requireAdmin();
        if (isAuthResponse(auth)) return auth;

        let body: { status?: string; reason?: string };
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: "Invalid request body" }, { status: 400 });
        }

        if (body.status !== "APPROVED" && body.status !== "REJECTED") {
          return Response.json({ error: "Invalid status" }, { status: 400 });
        }

        const review = await prisma.review.findUnique({ where: { id: params.id } });
        if (!review) return Response.json({ error: "Review not found" }, { status: 404 });

        const updated = await prisma.review.update({
          where: { id: params.id },
          data: {
            status: body.status,
            approvedAt: body.status === "APPROVED" ? new Date() : null,
            approvedBy: auth.email,
            rejectionReason:
              body.status === "REJECTED" ? validators.sanitizeText(body.reason || "", 500) : null,
          },
        });

        if (body.status === "APPROVED" && review.status !== "APPROVED") {
          const approvedReviews = await prisma.review.findMany({
            where: { productId: review.productId, status: "APPROVED" },
            select: { rating: true },
          });
          const avgRating =
            approvedReviews.length > 0
              ? Math.round(
                  (approvedReviews.reduce((sum, r) => sum + r.rating, 0) / approvedReviews.length) *
                    10
                ) / 10
              : 0;

          await prisma.product.update({
            where: { id: review.productId },
            data: { rating: avgRating, reviewCount: approvedReviews.length },
          });
        }

        await logAuditAction({
          action: `REVIEW_${body.status}`,
          entityType: "Review",
          entityId: review.id,
          adminEmail: auth.email,
          adminRole: auth.role,
          previousValues: { status: review.status },
          newValues: { status: body.status },
        });

        return Response.json({ id: updated.id, status: updated.status });
      },

      /** DELETE /api/reviews/:id — admin only. */
      DELETE: async ({ params }) => {
        const auth = requireAdmin();
        if (isAuthResponse(auth)) return auth;

        const review = await prisma.review.findUnique({ where: { id: params.id } });
        if (!review) return Response.json({ error: "Review not found" }, { status: 404 });

        await prisma.review.delete({ where: { id: params.id } });

        await logAuditAction({
          action: "REVIEW_DELETED",
          entityType: "Review",
          entityId: review.id,
          adminEmail: auth.email,
          adminRole: auth.role,
          previousValues: { customerName: review.customerName, rating: review.rating },
        });

        return Response.json({ success: true });
      },
    },
  },
});
