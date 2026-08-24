/**
 * SQLite has no native enum type, so the roles/statuses below are plain
 * String columns in prisma/schema.prisma. These TS unions + guards are
 * the single source of truth the app validates against. Switching the
 * datasource to Postgres later can reintroduce real Prisma enums without
 * touching any code that imports from here.
 */

export const USER_ROLES = ["CUSTOMER", "STAFF", "ADMIN", "MASTER_ADMIN"] as const;
export type UserRole = (typeof USER_ROLES)[number];
export function isUserRole(value: unknown): value is UserRole {
  return typeof value === "string" && (USER_ROLES as readonly string[]).includes(value);
}

export function isAdminRole(role: UserRole): boolean {
  return role === "ADMIN" || role === "MASTER_ADMIN" || role === "STAFF";
}

export function isMasterAdmin(role: UserRole): boolean {
  return role === "MASTER_ADMIN";
}

export const REVIEW_STATUSES = ["PENDING", "APPROVED", "REJECTED"] as const;
export type ReviewStatus = (typeof REVIEW_STATUSES)[number];

export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_STATUSES = ["PENDING", "COMPLETED", "FAILED", "REFUNDED"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

/** Parse a JSON-array-in-String column back into a string array. Never throws. */
export function parseJsonArray(value: string | null | undefined): string[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((v) => typeof v === "string") : [];
  } catch {
    return [];
  }
}

export function toJsonArray(value: unknown): string {
  if (!Array.isArray(value)) return "[]";
  return JSON.stringify(value.filter((v) => typeof v === "string"));
}
