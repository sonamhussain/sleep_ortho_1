import { createServerFn } from "@tanstack/react-start";
import { readSession } from "@/backend/session";
import { isAdminRole } from "@/backend/types";

/**
 * Server function so the /admin layout's `beforeLoad` can check the session
 * cookie during SSR too (a route beforeLoad runs on both server and client;
 * a raw `fetch("/api/auth/me")` would have no origin to resolve against
 * during server-side rendering). This only gates the admin *page UI* — the
 * real security boundary is requireAdmin() inside every admin API handler.
 */
export const getAdminSession = createServerFn({ method: "GET" }).handler(async () => {
  const session = readSession();
  if (!session || !isAdminRole(session.role)) {
    return { authenticated: false as const };
  }
  return { authenticated: true as const, email: session.email, role: session.role };
});
