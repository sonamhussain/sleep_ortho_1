import { createFileRoute } from "@tanstack/react-router";
import type { Prisma } from "@prisma/client";
import prisma from "@/backend/db";
import { requireAdmin, isAuthResponse } from "@/backend/auth-guard";

export const Route = createFileRoute("/api/customers")({
  server: {
    handlers: {
      /** GET /api/customers?search=&role=&skip=&take= — admin only. */
      GET: async ({ request }) => {
        const auth = requireAdmin();
        if (isAuthResponse(auth)) return auth;

        const url = new URL(request.url);
        const search = url.searchParams.get("search");
        const role = url.searchParams.get("role");
        const skip = Math.max(0, parseInt(url.searchParams.get("skip") || "0") || 0);
        const take = Math.min(100, Math.max(1, parseInt(url.searchParams.get("take") || "25") || 25));

        const where: Prisma.UserWhereInput = {};
        if (role) where.role = role;
        if (search) {
          where.OR = [
            { email: { contains: search } },
            { firstName: { contains: search } },
            { lastName: { contains: search } },
          ];
        }

        const [users, total] = await Promise.all([
          prisma.user.findMany({
            where,
            skip,
            take,
            orderBy: { createdAt: "desc" },
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
              phone: true,
              role: true,
              isActive: true,
              createdAt: true,
              _count: { select: { orders: true, reviews: true } },
            },
          }),
          prisma.user.count({ where }),
        ]);

        return Response.json({ customers: users, total });
      },
    },
  },
});
