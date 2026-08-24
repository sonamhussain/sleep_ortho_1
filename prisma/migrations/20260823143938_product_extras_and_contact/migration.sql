-- CreateTable
CREATE TABLE "ContactMessage" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Product" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "tagline" TEXT,
    "type" TEXT NOT NULL,
    "firmness" TEXT NOT NULL,
    "sizes" TEXT NOT NULL,
    "positions" TEXT NOT NULL DEFAULT '[]',
    "basePrice" INTEGER NOT NULL,
    "salePrice" INTEGER,
    "compareAtPrice" INTEGER,
    "images" TEXT NOT NULL,
    "features" TEXT NOT NULL,
    "materials" TEXT NOT NULL,
    "dimensions" TEXT NOT NULL,
    "brand" TEXT NOT NULL,
    "rating" REAL NOT NULL DEFAULT 0,
    "reviewCount" INTEGER NOT NULL DEFAULT 0,
    "inventory" INTEGER NOT NULL DEFAULT 0,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "isNewArrival" BOOLEAN NOT NULL DEFAULT false,
    "isMidRange" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "createdBy" TEXT
);
INSERT INTO "new_Product" ("basePrice", "brand", "compareAtPrice", "createdAt", "createdBy", "description", "dimensions", "features", "firmness", "id", "images", "inventory", "isActive", "isFeatured", "isMidRange", "isNewArrival", "materials", "name", "rating", "reviewCount", "salePrice", "sizes", "slug", "tagline", "type", "updatedAt") SELECT "basePrice", "brand", "compareAtPrice", "createdAt", "createdBy", "description", "dimensions", "features", "firmness", "id", "images", "inventory", "isActive", "isFeatured", "isMidRange", "isNewArrival", "materials", "name", "rating", "reviewCount", "salePrice", "sizes", "slug", "tagline", "type", "updatedAt" FROM "Product";
DROP TABLE "Product";
ALTER TABLE "new_Product" RENAME TO "Product";
CREATE UNIQUE INDEX "Product_slug_key" ON "Product"("slug");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE INDEX "ContactMessage_status_idx" ON "ContactMessage"("status");

-- CreateIndex
CREATE INDEX "ContactMessage_createdAt_idx" ON "ContactMessage"("createdAt");
