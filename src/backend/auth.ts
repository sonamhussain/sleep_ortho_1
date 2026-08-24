import jwt, { type SignOptions } from "jsonwebtoken";
import type { UserRole } from "./types";

const JWT_SECRET = process.env["JWT_SECRET"] || "dev-secret-key";
const JWT_EXPIRY = (process.env["JWT_EXPIRY"] || "7d") as Exclude<
  SignOptions["expiresIn"],
  undefined
>;

export interface JWTPayload {
  userId: string;
  email: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

/**
 * Generate JWT token for a user
 */
export function generateToken(payload: Omit<JWTPayload, "iat" | "exp">): string {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRY,
  });
}

/**
 * Verify JWT token and return payload
 */
export function verifyToken(token: string): JWTPayload | null {
  try {
    const payload = jwt.verify(token, JWT_SECRET) as JWTPayload;
    return payload;
  } catch (error) {
    return null;
  }
}

/**
 * Extract token from Authorization header
 */
export function getTokenFromHeader(authHeader?: string): string | null {
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }
  return authHeader.slice(7); // Remove "Bearer " prefix
}

export { isAdminRole, isMasterAdmin } from "./types";
