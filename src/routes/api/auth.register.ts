import { createFileRoute } from "@tanstack/react-router";
import bcrypt from "bcryptjs";
import prisma from "@/backend/db";
import { setSessionCookie } from "@/backend/session";
import { logAuditAction } from "@/backend/audit";
import { rateLimitGuard } from "@/backend/rateLimit";
import { validators } from "@/backend/middleware";

const BCRYPT_ROUNDS = 12;

export const Route = createFileRoute("/api/auth/register")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const limited = rateLimitGuard(request, "AUTH_STRICT", "register");
        if (limited) return limited;

        let body: {
          email?: string;
          password?: string;
          firstName?: string;
          lastName?: string;
        };
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: "Invalid request body" }, { status: 400 });
        }

        const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
        const password = typeof body.password === "string" ? body.password : "";

        if (!email || !validators.email(email)) {
          return Response.json({ error: "Please provide a valid email address" }, { status: 400 });
        }
        if (password.length < 8) {
          return Response.json(
            { error: "Password must be at least 8 characters" },
            { status: 400 }
          );
        }

        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) {
          // Same response shape as success would be nicer for enumeration
          // resistance, but signup UX generally needs to say "in use" —
          // acceptable tradeoff for registration (unlike login/reset).
          return Response.json({ error: "An account with this email already exists" }, {
            status: 409,
          });
        }

        const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
        const user = await prisma.user.create({
          data: {
            email,
            password: passwordHash,
            firstName: validators.sanitizeText(body.firstName || "", 100) || null,
            lastName: validators.sanitizeText(body.lastName || "", 100) || null,
            role: "CUSTOMER",
          },
        });

        setSessionCookie({ userId: user.id, email: user.email, role: "CUSTOMER" });

        await logAuditAction({
          action: "USER_REGISTERED",
          entityType: "User",
          entityId: user.id,
          adminEmail: user.email,
          adminRole: "CUSTOMER",
        });

        return Response.json(
          {
            user: {
              id: user.id,
              email: user.email,
              firstName: user.firstName,
              lastName: user.lastName,
              role: user.role,
            },
          },
          { status: 201 }
        );
      },
    },
  },
});
