import { createFileRoute } from "@tanstack/react-router";
import { requireAdmin, isAuthResponse } from "@/backend/auth-guard";
import { getAuditLogs } from "@/backend/audit";

export const Route = createFileRoute("/api/audit-logs")({
  server: {
    handlers: {
      /**
       * GET /api/audit-logs — admin only. Search/filter/paginate the
       * immutable admin action log. No PUT/DELETE handler exists on this
       * route on purpose — audit logs are append-only.
       */
      GET: async ({ request }) => {
        const auth = requireAdmin();
        if (isAuthResponse(auth)) return auth;

        const url = new URL(request.url);
        const action = url.searchParams.get("action") || undefined;
        const adminEmail = url.searchParams.get("adminEmail") || undefined;
        const entityType = url.searchParams.get("entityType") || undefined;
        const startDate = url.searchParams.get("startDate");
        const endDate = url.searchParams.get("endDate");
        const sort = url.searchParams.get("sort") === "oldest" ? "oldest" : "newest";
        const skip = Math.max(0, parseInt(url.searchParams.get("skip") || "0") || 0);
        const take = Math.min(200, Math.max(1, parseInt(url.searchParams.get("take") || "50") || 50));

        const { logs, total } = await getAuditLogs({
          ...(action ? { action } : {}),
          ...(adminEmail ? { adminEmail } : {}),
          ...(entityType ? { entityType } : {}),
          ...(startDate ? { startDate: new Date(startDate) } : {}),
          ...(endDate ? { endDate: new Date(endDate) } : {}),
          limit: take,
          offset: skip,
          sort,
        });

        return Response.json({ logs, total });
      },
    },
  },
});
