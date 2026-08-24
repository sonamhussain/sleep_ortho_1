import { createFileRoute } from "@tanstack/react-router";
import { requireSession, isAuthResponse } from "@/backend/auth-guard";

export const Route = createFileRoute("/api/auth/me")({
  server: {
    handlers: {
      GET: async () => {
        const session = requireSession();
        if (isAuthResponse(session)) return session;
        return Response.json({ user: session });
      },
    },
  },
});
