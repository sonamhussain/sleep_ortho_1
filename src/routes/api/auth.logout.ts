import { createFileRoute } from "@tanstack/react-router";
import { clearSessionCookie } from "@/backend/session";
import { logAuditAction } from "@/backend/audit";
import { requireSession, isAuthResponse } from "@/backend/auth-guard";
import { isAdminRole } from "@/backend/types";

export const Route = createFileRoute("/api/auth/logout")({
  server: {
    handlers: {
      POST: async () => {
        const session = requireSession();
        if (!isAuthResponse(session)) {
          await logAuditAction({
            action: isAdminRole(session.role) ? "ADMIN_LOGOUT" : "USER_LOGOUT",
            entityType: "User",
            entityId: session.userId,
            adminEmail: session.email,
            adminRole: session.role,
          });
        }
        clearSessionCookie();
        return Response.json({ ok: true });
      },
    },
  },
});
