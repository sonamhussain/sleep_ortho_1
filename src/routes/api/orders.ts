import { createFileRoute } from "@tanstack/react-router";
import type { Prisma } from "@prisma/client";
import prisma from "@/backend/db";
import { logAuditAction } from "@/backend/audit";
import { requireSession, requireAdmin, isAuthResponse } from "@/backend/auth-guard";
import { rateLimitGuard } from "@/backend/rateLimit";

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

export const Route = createFileRoute("/api/orders")({
  server: {
    handlers: {
      /**
       * GET /api/orders — a logged-in customer sees only their own orders
       * (userId is taken from the session, never from a query param).
       * Pass admin=true (requires an admin session) to see every order.
       */
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const wantsAdmin = url.searchParams.get("admin") === "true";
        const skip = Math.max(0, parseInt(url.searchParams.get("skip") || "0") || 0);
        const take = Math.min(100, Math.max(1, parseInt(url.searchParams.get("take") || "20") || 20));

        let where: Prisma.OrderWhereInput = {};

        if (wantsAdmin) {
          const auth = requireAdmin();
          if (isAuthResponse(auth)) return auth;

          const status = url.searchParams.get("status");
          const search = url.searchParams.get("search");
          if (status) where.orderStatus = status;
          if (search) {
            where = {
              ...where,
              OR: [
                { customerEmail: { contains: search } },
                { customerName: { contains: search } },
                { id: { contains: search } },
              ],
            };
          }
        } else {
          const session = requireSession();
          if (isAuthResponse(session)) return session;
          where.userId = session.userId;
        }

        const [orders, total] = await Promise.all([
          prisma.order.findMany({
            where,
            skip,
            take,
            orderBy: { createdAt: "desc" },
            include: { items: { include: { product: { select: { name: true, slug: true } } } } },
          }),
          prisma.order.count({ where }),
        ]);

        return Response.json({ orders: orders.map(serializeOrder), total });
      },

      /**
       * POST /api/orders — create an order from the current user's cart.
       * Requires a session; userId always comes from the session, never
       * from the request body (prevents placing orders as another user).
       */
      POST: async ({ request }) => {
        const limited = rateLimitGuard(request, "API_MODERATE", "orders-create");
        if (limited) return limited;

        const session = requireSession();
        if (isAuthResponse(session)) return session;

        let body: {
          items?: { productId: string; quantity: number; size?: string; firmness?: string }[];
          total?: number;
          shippingAddress?: unknown;
          billingAddress?: unknown;
          customerPhone?: string;
          discountCode?: string;
        };
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: "Invalid request body" }, { status: 400 });
        }

        if (!body.items?.length || !body.total || !body.shippingAddress) {
          return Response.json(
            { error: "items, total, and shippingAddress are required" },
            { status: 400 }
          );
        }

        // Recompute the subtotal from authoritative DB prices — never trust
        // a client-supplied total or per-item price.
        let subtotal = 0;
        const itemsForCreate: {
          productId: string;
          quantity: number;
          pricePerUnit: number;
          size: string | null;
          firmness: string | null;
          total: number;
        }[] = [];

        for (const item of body.items) {
          if (!item.productId || !Number.isInteger(item.quantity) || item.quantity < 1) {
            return Response.json({ error: "Invalid order item" }, { status: 400 });
          }
          const product = await prisma.product.findUnique({ where: { id: item.productId } });
          if (!product || !product.isActive) {
            return Response.json({ error: `Product ${item.productId} not found` }, { status: 404 });
          }
          if (product.inventory < item.quantity) {
            return Response.json(
              { error: `Insufficient inventory for ${product.name}` },
              { status: 400 }
            );
          }
          const pricePerUnit = product.salePrice ?? product.basePrice;
          const lineTotal = pricePerUnit * item.quantity;
          subtotal += lineTotal;
          itemsForCreate.push({
            productId: product.id,
            quantity: item.quantity,
            pricePerUnit,
            size: item.size ?? null,
            firmness: item.firmness ?? null,
            total: lineTotal,
          });
        }

        let discountAmount = 0;
        let discountCode: string | undefined;
        if (body.discountCode) {
          const discount = await prisma.discount.findUnique({ where: { code: body.discountCode } });
          const now = new Date();
          if (
            discount &&
            discount.isActive &&
            now >= discount.startDate &&
            now <= discount.endDate &&
            discount.usageCount < (discount.usageLimit ?? Infinity) &&
            subtotal >= (discount.minOrderValue ?? 0)
          ) {
            discountAmount =
              discount.type === "percentage"
                ? Math.min(Math.round((subtotal * discount.value) / 100), discount.maxDiscount ?? Infinity)
                : Math.min(discount.value, discount.maxDiscount ?? Infinity);
            discountCode = discount.code;
          }
        }

        const tax = Math.round((subtotal - discountAmount) * 0.05);
        const total = subtotal - discountAmount + tax;

        const user = await prisma.user.findUnique({ where: { id: session.userId } });
        if (!user) return Response.json({ error: "User not found" }, { status: 404 });

        const order = await prisma.order.create({
          data: {
            userId: user.id,
            customerEmail: user.email,
            customerName: `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() || user.email,
            customerPhone: body.customerPhone ?? null,
            shippingAddress: JSON.stringify(body.shippingAddress),
            billingAddress: JSON.stringify(body.billingAddress ?? body.shippingAddress),
            items: { create: itemsForCreate },
            subtotal,
            discountAmount,
            discountCode: discountCode ?? null,
            tax,
            total,
            paymentStatus: "PENDING",
            orderStatus: "PENDING",
          },
          include: { items: true },
        });

        if (discountCode) {
          await prisma.discount.update({
            where: { code: discountCode },
            data: { usageCount: { increment: 1 } },
          });
        }

        await logAuditAction({
          action: "ORDER_CREATED",
          entityType: "Order",
          entityId: order.id,
          adminEmail: user.email,
          adminRole: "CUSTOMER",
          newValues: { orderId: order.id, total },
        });

        return Response.json(serializeOrder(order), { status: 201 });
      },
    },
  },
});
