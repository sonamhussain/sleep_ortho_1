import { createFileRoute } from "@tanstack/react-router";
import prisma from "@/backend/db";
import { logAuditAction } from "@/backend/audit";
import { requireAdmin, requireMasterAdmin, isAuthResponse } from "@/backend/auth-guard";
import { isUserRole } from "@/backend/types";

export const Route = createFileRoute("/api/customers/$id")({
  server: {
    handlers: {
      /** GET /api/customers/:id — admin only. */
      GET: async ({ params }) => {
        const auth = requireAdmin();
        if (isAuthResponse(auth)) return auth;

        const user = await prisma.user.findUnique({
          where: { id: params.id },
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            phone: true,
            role: true,
            isActive: true,
            createdAt: true,
            addresses: true,
            orders: {
              select: { id: true, total: true, orderStatus: true, paymentStatus: true, createdAt: true },
              orderBy: { createdAt: "desc" },
              take: 10,
            },
          },
        });
        if (!user) return Response.json({ error: "Customer not found" }, { status: 404 });
        return Response.json(user);
      },

      /**
       * PUT /api/customers/:id — update account status or role.
       * Changing `isActive` requires admin. Changing `role` (privilege
       * escalation risk) requires MASTER_ADMIN specifically — a plain
       * admin cannot grant themselves or anyone else admin rights.
       */
      PUT: async ({ request, params }) => {
        let body: { isActive?: boolean; role?: string };
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: "Invalid request body" }, { status: 400 });
        }

        const existing = await prisma.user.findUnique({ where: { id: params.id } });
        if (!existing) return Response.json({ error: "Customer not found" }, { status: 404 });

        const data: { isActive?: boolean; role?: string } = {};

        if (body.role !== undefined) {
          const auth = requireMasterAdmin();
          if (isAuthResponse(auth)) return auth;
          if (!isUserRole(body.role)) {
            return Response.json({ error: "Invalid role" }, { status: 400 });
          }
          data.role = body.role;

          await logAuditAction({
            action: "USER_ROLE_CHANGED",
            entityType: "User",
            entityId: existing.id,
            adminEmail: auth.email,
            adminRole: auth.role,
            previousValues: { role: existing.role },
            newValues: { role: body.role },
          });
        } else {
          const auth = requireAdmin();
          if (isAuthResponse(auth)) return auth;
        }

        if (body.isActive !== undefined) {
          data.isActive = body.isActive;
        }

        const updated = await prisma.user.update({
          where: { id: params.id },
          data,
          select: { id: true, email: true, role: true, isActive: true },
        });

        return Response.json(updated);
      },
    },
  },
});
