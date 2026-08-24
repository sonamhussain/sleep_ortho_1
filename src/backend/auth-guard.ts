import { readSession } from "./session";
import { isAdminRole, isMasterAdmin, type UserRole } from "./types";

export interface AuthedSession {
  userId: string;
  email: string;
  role: UserRole;
}

function unauthorized(message = "Authentication required"): Response {
  return Response.json({ error: message }, { status: 401 });
}

function forbidden(message = "Insufficient permissions"): Response {
  return Response.json({ error: message }, { status: 403 });
}

/**
 * Read + validate the session for the current request.
 * CRITICAL: this is the real security boundary — call it inside every
 * handler that touches private data or performs a mutation. A route/UI
 * guard is not sufficient on its own.
 */
export function requireSession(): AuthedSession | Response {
  const session = readSession();
  if (!session) return unauthorized();
  return { userId: session.userId, email: session.email, role: session.role };
}

export function requireAdmin(): AuthedSession | Response {
  const session = requireSession();
  if (session instanceof Response) return session;
  if (!isAdminRole(session.role)) return forbidden("Admin access required");
  return session;
}

export function requireMasterAdmin(): AuthedSession | Response {
  const session = requireSession();
  if (session instanceof Response) return session;
  if (!isMasterAdmin(session.role)) return forbidden("Master admin access required");
  return session;
}

export function isAuthResponse(value: AuthedSession | Response): value is Response {
  return value instanceof Response;
}
