import { createFileRoute } from "@tanstack/react-router";
import prisma from "@/backend/db";
import { rateLimitGuard } from "@/backend/rateLimit";
import { validators } from "@/backend/middleware";
import { requireAdmin, isAuthResponse } from "@/backend/auth-guard";

export const Route = createFileRoute("/api/contact")({
  server: {
    handlers: {
      /** POST /api/contact — public contact form. Rate-limited per IP. */
      POST: async ({ request }) => {
        const limited = rateLimitGuard(request, "SUBMISSION", "contact-submit");
        if (limited) return limited;

        let body: { name?: string; email?: string; subject?: string; message?: string };
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: "Invalid request body" }, { status: 400 });
        }

        const name = validators.sanitizeText(body.name || "", 100);
        const email = (body.email || "").trim().toLowerCase();
        const subject = validators.sanitizeText(body.subject || "", 200);
        const message = validators.sanitizeText(body.message || "", 5000);

        if (!name || !email || !subject || !message) {
          return Response.json({ error: "All fields are required" }, { status: 400 });
        }
        if (!validators.email(email)) {
          return Response.json({ error: "Invalid email address" }, { status: 400 });
        }

        const contactMessage = await prisma.contactMessage.create({
          data: { name, email, subject, message },
        });

        return Response.json(
          { message: "Message received. We'll get back to you soon.", id: contactMessage.id },
          { status: 201 }
        );
      },

      /** GET /api/contact — admin only, view submitted messages. */
      GET: async ({ request }) => {
        const auth = requireAdmin();
        if (isAuthResponse(auth)) return auth;

        const url = new URL(request.url);
        const skip = Math.max(0, parseInt(url.searchParams.get("skip") || "0") || 0);
        const take = Math.min(100, Math.max(1, parseInt(url.searchParams.get("take") || "50") || 50));

        const [messages, total] = await Promise.all([
          prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, skip, take }),
          prisma.contactMessage.count(),
        ]);

        return Response.json({ messages, total });
      },
    },
  },
});
