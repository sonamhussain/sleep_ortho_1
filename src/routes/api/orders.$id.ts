import { createFileRoute } from "@tanstack/react-router";
import prisma from "@/backend/db";
import { logAuditAction } from "@/backend/audit";
import { requireSession, requireAdmin, isAuthResponse } from "@/backend/auth-guard";

const VALID_STATUSES = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"];

function parseAddress(s: string): unknown {
  try {
    return JSON.parse(s);
  } catch {
    return null;
  }
}

function serializeOrder<T extends { shippingAddress: string; billingAddress: string }>(order: T) {
  return {
    ...order,
    shippingAddress: parseAddress(order.shippingAddress),
    billingAddress: parseAddress(order.billingAddress),
  };
}

export const Route = createFileRoute("/api/orders/$id")({
  server: {
    handlers: {
      /** GET /api/orders/:id — the owning customer or an admin. */
      GET: async ({ params }) => {
        const session = requireSession();
        if (isAuthResponse(session)) return session;

        const order = await prisma.order.findUnique({
          where: { id: params.id },
          include: { items: { include: { product: { select: { name: true, slug: true, images: true } } } } },
        });
        if (!order) return Response.json({ error: "Order not found" }, { status: 404 });

        const isOwner = order.userId === session.userId;
        const isAdmin = ["ADMIN", "MASTER_ADMIN", "STAFF"].includes(session.role);
        if (!isOwner && !isAdmin) {
          return Response.json({ error: "Not authorized to view this order" }, { status: 403 });
        }

        return Response.json(serializeOrder(order));
      },

      /** PUT /api/orders/:id — update order status. Admin only. */
      PUT: async ({ request, params }) => {
        const auth = requireAdmin();
        if (isAuthResponse(auth)) return auth;

        let body: { orderStatus?: string };
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: "Invalid request body" }, { status: 400 });
        }

        if (!body.orderStatus || !VALID_STATUSES.includes(body.orderStatus)) {
          return Response.json({ error: "Invalid orderStatus" }, { status: 400 });
        }

        const existing = await prisma.order.findUnique({ where: { id: params.id } });
        if (!existing) return Response.json({ error: "Order not found" }, { status: 404 });

        const updated = await prisma.order.update({
          where: { id: params.id },
          data: { orderStatus: body.orderStatus },
        });

        await logAuditAction({
          action: "ORDER_STATUS_CHANGED",
          entityType: "Order",
          entityId: updated.id,
          adminEmail: auth.email,
          adminRole: auth.role,
          previousValues: { orderStatus: existing.orderStatus },
          newValues: { orderStatus: updated.orderStatus },
        });

        return Response.json(serializeOrder(updated));
      },
    },
  },
});
