import { createFileRoute } from "@tanstack/react-router";
import prisma from "@/backend/db";
import { requireAdmin, isAuthResponse } from "@/backend/auth-guard";

export const Route = createFileRoute("/api/admin-stats")({
  server: {
    handlers: {
      /** GET /api/admin-stats — dashboard summary numbers. Admin only. */
      GET: async () => {
        const auth = requireAdmin();
        if (isAuthResponse(auth)) return auth;

        const [
          totalProducts,
          activeProducts,
          totalOrders,
          pendingOrders,
          totalCustomers,
          activeOffers,
          recentOrders,
          recentReviews,
          recentAuditLogs,
          revenueAgg,
        ] = await Promise.all([
          prisma.product.count(),
          prisma.product.count({ where: { isActive: true } }),
          prisma.order.count(),
          prisma.order.count({ where: { orderStatus: "PENDING" } }),
          prisma.user.count({ where: { role: "CUSTOMER" } }),
          prisma.offer.count({
            where: { isActive: true, startDate: { lte: new Date() }, endDate: { gte: new Date() } },
          }),
          prisma.order.findMany({
            orderBy: { createdAt: "desc" },
            take: 5,
            select: {
              id: true,
              customerName: true,
              total: true,
              orderStatus: true,
              createdAt: true,
            },
          }),
          prisma.review.findMany({
            orderBy: { createdAt: "desc" },
            take: 5,
            select: {
              id: true,
              customerName: true,
              rating: true,
              status: true,
              createdAt: true,
              product: { select: { name: true } },
            },
          }),
          prisma.auditLog.findMany({
            orderBy: { createdAt: "desc" },
            take: 8,
            select: { id: true, action: true, adminEmail: true, createdAt: true },
          }),
          prisma.order.aggregate({
            where: { paymentStatus: "COMPLETED" },
            _sum: { total: true },
          }),
        ]);

        return Response.json({
          totalProducts,
          activeProducts,
          totalOrders,
          pendingOrders,
          totalCustomers,
          activeOffers,
          revenue: revenueAgg._sum.total ?? 0,
          recentOrders,
          recentReviews,
          recentAuditLogs,
        });
      },
    },
  },
});
