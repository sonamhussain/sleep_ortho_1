import { createFileRoute } from "@tanstack/react-router";
import type { Prisma } from "@prisma/client";
import prisma from "@/backend/db";
import { logAuditAction } from "@/backend/audit";
import { requireAdmin, isAuthResponse } from "@/backend/auth-guard";
import { rateLimitGuard, getClientIpFromRequest } from "@/backend/rateLimit";
import { validators } from "@/backend/middleware";
import { parseJsonArray, toJsonArray } from "@/backend/types";

function serializeReview(review: {
  id: string;
  customerName: string;
  rating: number;
  reviewText: string;
  images: string;
  isVerifiedPurchase: boolean;
  createdAt: Date;
  status: string;
}) {
  return {
    id: review.id,
    customerName: review.customerName,
    rating: review.rating,
    reviewText: review.reviewText,
    images: parseJsonArray(review.images),
    isVerifiedPurchase: review.isVerifiedPurchase,
    createdAt: review.createdAt.toISOString(),
    status: review.status,
  };
}

export const Route = createFileRoute("/api/reviews")({
  server: {
    handlers: {
      /**
       * GET /api/reviews?productId=&status=&skip=&take= — public shows only
       * APPROVED reviews. Pass admin=true (requires an admin session) to see
       * all statuses and filter by status.
       */
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const wantsAdmin = url.searchParams.get("admin") === "true";

        if (wantsAdmin) {
          const auth = requireAdmin();
          if (isAuthResponse(auth)) return auth;
        } else {
          const limited = rateLimitGuard(request, "API_RELAXED", "reviews-list");
          if (limited) return limited;
        }

        const productId = url.searchParams.get("productId");
        const status = url.searchParams.get("status");
        const skip = Math.max(0, parseInt(url.searchParams.get("skip") || "0") || 0);
        const take = Math.min(100, Math.max(1, parseInt(url.searchParams.get("take") || "20") || 20));

        const where: Prisma.ReviewWhereInput = {};
        if (productId) where.productId = productId;
        if (wantsAdmin && status) {
          where.status = status;
        } else if (!wantsAdmin) {
          where.status = "APPROVED";
        }

        const [reviews, total] = await Promise.all([
          prisma.review.findMany({
            where,
            skip,
            take,
            orderBy: { createdAt: "desc" },
            select: {
              id: true,
              customerName: true,
              customerEmail: true,
              rating: true,
              reviewText: true,
              images: true,
              isVerifiedPurchase: true,
              createdAt: true,
              status: true,
              productId: true,
            },
          }),
          prisma.review.count({ where }),
        ]);

        return Response.json({
          reviews: reviews.map((r) =>
            wantsAdmin
              ? { ...serializeReview(r), customerEmail: r.customerEmail, productId: r.productId }
              : serializeReview(r)
          ),
          total,
        });
      },

      /** POST /api/reviews — submit a new review (pending moderation). Rate-limited per IP. */
      POST: async ({ request }) => {
        const limited = rateLimitGuard(request, "SUBMISSION", "review-submit");
        if (limited) return limited;

        let body: Record<string, unknown>;
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: "Invalid request body" }, { status: 400 });
        }

        const required = ["productId", "customerName", "customerEmail", "rating", "reviewText"];
        for (const field of required) {
          if (!(field in body) || !body[field]) {
            return Response.json({ error: `Missing required field: ${field}` }, { status: 400 });
          }
        }

        const rating = Number(body["rating"]);
        if (!validators.rating(rating)) {
          return Response.json({ error: "Rating must be a whole number between 1 and 5" }, {
            status: 400,
          });
        }

        const customerEmail = String(body["customerEmail"]).trim().toLowerCase();
        if (!validators.email(customerEmail)) {
          return Response.json({ error: "Invalid email address" }, { status: 400 });
        }

        const reviewText = validators.sanitizeText(String(body["reviewText"]), 2000);
        if (reviewText.length < 10) {
          return Response.json(
            { error: "Review must be at least 10 characters" },
            { status: 400 }
          );
        }

        const product = await prisma.product.findUnique({
          where: { id: String(body["productId"]) },
        });
        if (!product) {
          return Response.json({ error: "Product not found" }, { status: 404 });
        }

        const review = await prisma.review.create({
          data: {
            productId: product.id,
            customerName: validators.sanitizeText(String(body["customerName"]), 100),
            customerEmail,
            rating,
            reviewText,
            images: toJsonArray(body["images"] ?? []),
            isVerifiedPurchase: false,
            status: "PENDING",
          },
        });

        await logAuditAction({
          action: "REVIEW_SUBMITTED",
          entityType: "Review",
          entityId: review.id,
          adminEmail: "customer",
          adminRole: "CUSTOMER",
          newValues: { productId: product.id, rating },
          ipAddress: getClientIpFromRequest(request),
          userAgent: request.headers.get("user-agent") ?? undefined,
        });

        return Response.json(
          { message: "Review submitted and is pending moderation", reviewId: review.id },
          { status: 201 }
        );
      },
    },
  },
});
