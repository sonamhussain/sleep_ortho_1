import type { Prisma } from "@prisma/client";
import type { UserRole } from "./types";
import prisma from "./db";

export interface AuditLogInput {
  action: string;
  entityType: string;
  entityId?: string | undefined;
  adminEmail: string;
  adminRole: UserRole;
  previousValues?: Record<string, unknown> | undefined;
  newValues?: Record<string, unknown> | undefined;
  ipAddress?: string | undefined;
  userAgent?: string | undefined;
  status?: "SUCCESS" | "FAILURE" | undefined;
  errorMessage?: string | undefined;
}

/**
 * Log an administrative action
 */
export async function logAuditAction(input: AuditLogInput): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId ?? null,
        adminEmail: input.adminEmail,
        adminRole: input.adminRole,
        previousValues: input.previousValues ? JSON.stringify(input.previousValues) : null,
        newValues: input.newValues ? JSON.stringify(input.newValues) : null,
        ipAddress: input.ipAddress ?? null,
        userAgent: input.userAgent ?? null,
        status: input.status || "SUCCESS",
        errorMessage: input.errorMessage ?? null,
      },
    });
  } catch (error) {
    // Log to console but don't throw - we don't want audit failures to break the app
    console.error("Failed to create audit log:", error);
  }
}

/**
 * Get audit logs with filtering
 */
export async function getAuditLogs(filters: {
  action?: string;
  adminEmail?: string;
  entityType?: string;
  startDate?: Date;
  endDate?: Date;
  limit?: number;
  offset?: number;
  sort?: "newest" | "oldest";
}) {
  const where: Prisma.AuditLogWhereInput = {};

  if (filters.action) where.action = filters.action;
  if (filters.adminEmail) where.adminEmail = { contains: filters.adminEmail };
  if (filters.entityType) where.entityType = filters.entityType;
  if (filters.startDate || filters.endDate) {
    where.createdAt = {
      ...(filters.startDate ? { gte: filters.startDate } : {}),
      ...(filters.endDate ? { lte: filters.endDate } : {}),
    };
  }

  const [logs, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: filters.sort === "oldest" ? "asc" : "desc" },
      take: filters.limit || 50,
      skip: filters.offset || 0,
    }),
    prisma.auditLog.count({ where }),
  ]);

  return { logs, total };
}
