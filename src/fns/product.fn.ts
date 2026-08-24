import { createServerFn } from "@tanstack/react-start";
import prisma from "@/backend/db";
import { toViewProduct } from "@/backend/serializers";

/**
 * Server function (not a REST route) so it can be called directly from an
 * isomorphic route `loader` — loaders run on both server and client, and a
 * loader can't import Prisma directly (it would try to bundle better-sqlite3
 * into the browser). createServerFn handles the server/client split for us.
 */
export const getProductBySlug = createServerFn({ method: "GET" })
  .validator((slug: string) => slug)
  .handler(async ({ data: slug }) => {
    const product = await prisma.product.findFirst({
      where: { OR: [{ id: slug }, { slug }], isActive: true },
    });
    return product ? toViewProduct(product) : null;
  });

export const getRelatedProducts = createServerFn({ method: "GET" })
  .validator((excludeId: string) => excludeId)
  .handler(async ({ data: excludeId }) => {
    const rows = await prisma.product.findMany({
      where: { isActive: true, id: { not: excludeId } },
      orderBy: { displayOrder: "asc" },
      take: 4,
    });
    return rows.map(toViewProduct);
  });
