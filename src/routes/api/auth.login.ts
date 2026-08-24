import { createFileRoute } from "@tanstack/react-router";
import bcrypt from "bcryptjs";
import prisma from "@/backend/db";
import { setSessionCookie } from "@/backend/session";
import { logAuditAction } from "@/backend/audit";
import { rateLimitGuard, getClientIpFromRequest } from "@/backend/rateLimit";
import { validators } from "@/backend/middleware";
import { isAdminRole } from "@/backend/types";

// Precomputed at module load so a "user not found" login takes the same
// time as a "wrong password" login (defeats email-enumeration via timing).
const DUMMY_PASSWORD_HASH = bcrypt.hashSync("dummy-password-for-timing-safety", 12);

export const Route = createFileRoute("/api/auth/login")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const limited = rateLimitGuard(request, "AUTH_STRICT", "login");
        if (limited) return limited;

        let body: { email?: string; password?: string };
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: "Invalid request body" }, { status: 400 });
        }

        const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
        const password = typeof body.password === "string" ? body.password : "";

        if (!email || !password || !validators.email(email)) {
          return Response.json({ error: "Invalid email or password" }, { status: 400 });
        }

        const user = await prisma.user.findUnique({ where: { email } });
        const hashToCheck = user?.password ?? DUMMY_PASSWORD_HASH;
        const passwordMatches = await bcrypt.compare(password, hashToCheck);
        const ok = user != null && passwordMatches;

        if (!ok) {
          return Response.json({ error: "Invalid email or password" }, { status: 401 });
        }

        const role = user.role as import("@/backend/types").UserRole;
        setSessionCookie({ userId: user.id, email: user.email, role });

        await logAuditAction({
          action: isAdminRole(role) ? "ADMIN_LOGIN" : "USER_LOGIN",
          entityType: "User",
          entityId: user.id,
          adminEmail: user.email,
          adminRole: role,
          ipAddress: getClientIpFromRequest(request),
          userAgent: request.headers.get("user-agent") ?? undefined,
        });

        return Response.json({
          user: {
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            role: user.role,
          },
        });
      },
    },
  },
});
