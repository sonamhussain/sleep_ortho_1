/**
 * Seeds the dev database from the same catalog copy that used to live only
 * in src/data/products.ts (kept there as the reference source; duplicated
 * here rather than imported because that file also imports Vite-processed
 * .jpg assets, which this plain Node script can't resolve). Product images
 * point at /public/products/* copies of the same files instead.
 *
 * Run with: npm run db:seed
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const SIZES = ["Single", "Twin", "Full", "Queen", "King", "California King"];

const PRODUCTS = [
  {
    slug: "cloud",
    name: "Cloud Mattress",
    tagline: "Weightless comfort, layer by layer",
    description:
      "A gently cradling memory foam build that softens pressure at the shoulders and hips without losing shape.",
    type: "Memory Foam",
    firmness: ["Soft", "Medium Soft", "Medium"],
    sizes: SIZES,
    positions: ["Side Sleeper", "Combination Sleeper"],
    features: ["Pressure Relief", "Motion Isolation", "Hypoallergenic"],
    basePrice: 4290000,
    compareAtPrice: 4990000,
    images: ["/products/product-1.jpg", "/products/product-4.jpg", "/products/product-2.jpg"],
    brand: "Sleep Ortho Signature",
    materials: "Open-cell memory foam, breathable knit cover, CertiPUR foams.",
    dimensions: "28 cm profile · Queen 152 × 203 cm",
    isFeatured: true,
    isNewArrival: false,
    isMidRange: false,
    displayOrder: 1,
    inventory: 40,
  },
  {
    slug: "signature",
    name: "Signature Mattress",
    tagline: "Our balanced everyday classic",
    description:
      "Balanced support with a quilted comfort top — designed to suit almost every sleeper in the house.",
    type: "Hybrid",
    firmness: ["Medium Soft", "Medium", "Medium Firm"],
    sizes: SIZES,
    positions: ["Side Sleeper", "Back Sleeper", "Combination Sleeper"],
    features: ["Edge Support", "Pressure Relief", "Cooling"],
    basePrice: 5690000,
    images: ["/products/product-2.jpg", "/products/product-1.jpg", "/products/product-4.jpg"],
    brand: "Sleep Ortho Signature",
    materials: "Pocketed micro-coils, latex comfort layer, organic cotton cover.",
    dimensions: "30 cm profile · Queen 152 × 203 cm",
    isFeatured: true,
    isNewArrival: false,
    isMidRange: true,
    displayOrder: 2,
    inventory: 35,
  },
  {
    slug: "luxe-hybrid",
    name: "Luxe Hybrid",
    tagline: "Coils and cashmere, quietly engineered",
    description:
      "Two coil systems and a plush pillow top create a hotel-suite feel with responsive, breathable support.",
    type: "Hybrid",
    firmness: ["Medium", "Medium Firm", "Firm"],
    sizes: SIZES,
    positions: ["Back Sleeper", "Combination Sleeper"],
    features: ["Edge Support", "Cooling", "Motion Isolation", "Organic Materials"],
    basePrice: 7890000,
    compareAtPrice: 8990000,
    images: ["/products/product-4.jpg", "/products/product-2.jpg", "/products/product-1.jpg"],
    brand: "Sleep Ortho Signature",
    materials: "Dual pocketed coils, cashmere blend pillow top, natural latex.",
    dimensions: "34 cm profile · Queen 152 × 203 cm",
    isFeatured: true,
    isNewArrival: false,
    isMidRange: false,
    displayOrder: 3,
    inventory: 20,
  },
  {
    slug: "essential",
    name: "Essential Mattress",
    tagline: "Considered comfort, honestly priced",
    description: "A clean, simple foam build with a supportive core — the easiest way into better sleep.",
    type: "Memory Foam",
    firmness: ["Medium Soft", "Medium"],
    sizes: ["Single", "Twin", "Full", "Queen", "King"],
    positions: ["Back Sleeper", "Stomach Sleeper"],
    features: ["Hypoallergenic", "Motion Isolation"],
    basePrice: 2290000,
    images: ["/products/product-3.jpg", "/products/product-1.jpg", "/products/product-4.jpg"],
    brand: "Sleep Ortho Studio",
    materials: "High-resilience support foam, soft-knit removable cover.",
    dimensions: "22 cm profile · Queen 152 × 203 cm",
    isFeatured: false,
    isNewArrival: false,
    isMidRange: true,
    displayOrder: 6,
    inventory: 60,
  },
  {
    slug: "orthopedic-support",
    name: "Orthopedic Support",
    tagline: "Firm alignment for tired backs",
    description: "A firmer, zoned support surface developed with physiotherapists for spinal alignment.",
    type: "Orthopedic",
    firmness: ["Medium Firm", "Firm"],
    sizes: SIZES,
    positions: ["Back Sleeper", "Stomach Sleeper"],
    features: ["Edge Support", "Pressure Relief", "Hypoallergenic"],
    basePrice: 6490000,
    images: ["/products/product-2.jpg", "/products/product-3.jpg", "/products/product-4.jpg"],
    brand: "Sleep Ortho Origin",
    materials: "7-zone high-density support core, quilted bamboo cover.",
    dimensions: "26 cm profile · Queen 152 × 203 cm",
    isFeatured: false,
    isNewArrival: false,
    isMidRange: true,
    displayOrder: 5,
    inventory: 25,
  },
  {
    slug: "cooling",
    name: "Cooling Mattress",
    tagline: "For sleepers who run warm",
    description: "Phase-change fibres and an airflow coil layer draw heat away through the night.",
    type: "Hybrid",
    firmness: ["Medium Soft", "Medium", "Medium Firm"],
    sizes: SIZES,
    positions: ["Side Sleeper", "Combination Sleeper", "Back Sleeper"],
    features: ["Cooling", "Motion Isolation", "Pressure Relief"],
    basePrice: 6990000,
    images: ["/products/product-1.jpg", "/products/product-2.jpg", "/products/product-3.jpg"],
    brand: "Sleep Ortho Studio",
    materials: "Phase-change cover, graphite-infused foam, airflow coils.",
    dimensions: "30 cm profile · Queen 152 × 203 cm",
    isFeatured: true,
    isNewArrival: true,
    isMidRange: false,
    displayOrder: 4,
    inventory: 18,
  },
  {
    slug: "botanic-latex",
    name: "Botanic Latex",
    tagline: "Natural bounce, nothing synthetic",
    description: "GOLS-certified natural latex over organic wool for buoyant, breathable support.",
    type: "Latex",
    firmness: ["Medium", "Medium Firm", "Firm"],
    sizes: ["Twin", "Full", "Queen", "King", "California King"],
    positions: ["Back Sleeper", "Combination Sleeper"],
    features: ["Organic Materials", "Cooling", "Hypoallergenic", "Edge Support"],
    basePrice: 8490000,
    images: ["/products/product-3.jpg", "/products/product-4.jpg", "/products/product-2.jpg"],
    brand: "Sleep Ortho Origin",
    materials: "Natural Talalay latex, organic wool, organic cotton cover.",
    dimensions: "28 cm profile · Queen 152 × 203 cm",
    isFeatured: false,
    isNewArrival: true,
    isMidRange: false,
    displayOrder: 7,
    inventory: 12,
  },
  {
    slug: "heritage-innerspring",
    name: "Heritage Innerspring",
    tagline: "Traditional support, refined",
    description: "A classic tempered coil unit with a soft quilted top and reinforced perimeter.",
    type: "Innerspring",
    firmness: ["Medium", "Medium Firm", "Firm"],
    sizes: ["Single", "Twin", "Full", "Queen", "King"],
    positions: ["Back Sleeper", "Stomach Sleeper"],
    features: ["Edge Support", "Cooling"],
    basePrice: 3490000,
    images: ["/products/product-2.jpg", "/products/product-4.jpg", "/products/product-1.jpg"],
    brand: "Sleep Ortho Studio",
    materials: "Tempered Bonnell coils, cotton felt, quilted knit cover.",
    dimensions: "24 cm profile · Queen 152 × 203 cm",
    isFeatured: false,
    isNewArrival: false,
    isMidRange: true,
    displayOrder: 9,
    inventory: 30,
  },
  {
    slug: "serene-soft",
    name: "Serene Soft",
    tagline: "A deep, sinking calm",
    description: "Our softest surface — a plush foam cradle made for dedicated side sleepers.",
    type: "Memory Foam",
    firmness: ["Soft", "Medium Soft"],
    sizes: ["Twin", "Full", "Queen", "King"],
    positions: ["Side Sleeper"],
    features: ["Pressure Relief", "Motion Isolation"],
    basePrice: 4790000,
    images: ["/products/product-1.jpg", "/products/product-3.jpg", "/products/product-4.jpg"],
    brand: "Sleep Ortho Signature",
    materials: "Gel memory foam, plush knit cover, transition comfort layer.",
    dimensions: "27 cm profile · Queen 152 × 203 cm",
    isFeatured: false,
    isNewArrival: false,
    isMidRange: true,
    displayOrder: 8,
    inventory: 22,
  },
  {
    slug: "atelier-grand",
    name: "Atelier Grand",
    tagline: "Our most considered build",
    description: "Hand-tufted, individually pocketed and finished in natural fibres — made to order.",
    type: "Hybrid",
    firmness: ["Medium Soft", "Medium", "Medium Firm"],
    sizes: ["Queen", "King", "California King"],
    positions: ["Side Sleeper", "Back Sleeper", "Combination Sleeper"],
    features: ["Organic Materials", "Edge Support", "Cooling", "Pressure Relief", "Hypoallergenic"],
    basePrice: 12990000,
    images: ["/products/product-4.jpg", "/products/product-1.jpg", "/products/product-2.jpg"],
    brand: "Sleep Ortho Origin",
    materials: "Hand-tufted horsehair, cashmere, natural latex, pocketed coils.",
    dimensions: "36 cm profile · Queen 152 × 203 cm",
    isFeatured: false,
    isNewArrival: true,
    isMidRange: false,
    displayOrder: 10,
    inventory: 8,
  },
  {
    slug: "guest-room",
    name: "Guest Room Essential",
    tagline: "Comfort for everyone else",
    description: "A compact, easy-care foam mattress that keeps guest rooms genuinely comfortable.",
    type: "Memory Foam",
    firmness: ["Medium"],
    sizes: ["Single", "Twin", "Full", "Queen"],
    positions: ["Back Sleeper", "Combination Sleeper"],
    features: ["Hypoallergenic"],
    basePrice: 1890000,
    images: ["/products/product-3.jpg", "/products/product-1.jpg", "/products/product-2.jpg"],
    brand: "Sleep Ortho Studio",
    materials: "Support foam core, washable soft-knit cover.",
    dimensions: "20 cm profile · Queen 152 × 203 cm",
    isFeatured: false,
    isNewArrival: false,
    isMidRange: true,
    displayOrder: 12,
    inventory: 45,
  },
  {
    slug: "align-ortho-plus",
    name: "Align Ortho Plus",
    tagline: "Zoned relief where you need it",
    description: "Firm zoned support with a pressure-relieving latex top layer for demanding backs.",
    type: "Orthopedic",
    firmness: ["Medium Firm", "Firm"],
    sizes: ["Twin", "Full", "Queen", "King", "California King"],
    positions: ["Back Sleeper", "Stomach Sleeper", "Combination Sleeper"],
    features: ["Edge Support", "Pressure Relief", "Organic Materials"],
    basePrice: 7490000,
    images: ["/products/product-2.jpg", "/products/product-1.jpg", "/products/product-3.jpg"],
    brand: "Sleep Ortho Origin",
    materials: "Zoned support core, natural latex top, organic cotton cover.",
    dimensions: "29 cm profile · Queen 152 × 203 cm",
    isFeatured: false,
    isNewArrival: false,
    isMidRange: false,
    displayOrder: 11,
    inventory: 15,
  },
];

const SAMPLE_REVIEWS = [
  { quote: "From the first night, I noticed the difference. No more waking at 3am.", name: "Ananya R.", email: "ananya.r@example.com" },
  { quote: "My shoulder pain eased within two weeks. Exactly as described.", name: "Rohit M.", email: "rohit.m@example.com" },
  { quote: "We share a bed and I no longer feel a thing when he turns over.", name: "Sara K.", email: "sara.k@example.com" },
  { quote: "Delivery was calm and careful, and the trial made the decision effortless.", name: "Vikram S.", email: "vikram.s@example.com" },
  { quote: "It feels like a hotel bed, except better — and it stays cool all night.", name: "Meera J.", email: "meera.j@example.com" },
  { quote: "Beautifully made. You can feel the quality the moment you sit on it.", name: "Daniel P.", email: "daniel.p@example.com" },
];

const HERO_IMAGES = [
  { imageUrl: "/hero/hero-bedroom.jpg", altText: "Sunlit bedroom with a premium mattress and cream linen bedding", displayOrder: 1 },
  { imageUrl: "/hero/promo-banner.jpg", altText: "Softly lit bedroom at dusk", displayOrder: 2 },
  { imageUrl: "/editorial/editorial-1.jpg", altText: "Nights that restore instead of interrupt", displayOrder: 3 },
  { imageUrl: "/products/cat-mattresses.jpg", altText: "Find your perfect sleep", displayOrder: 4 },
];

async function main() {
  console.log("Seeding database...");

  const adminEmail = process.env.ADMIN_EMAIL || "admin@dev.sleeportho.com";
  const adminPassword = process.env.MASTER_ADMIN_PASSWORD || "change-this-password";
  const adminPasswordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      password: adminPasswordHash,
      firstName: "Master",
      lastName: "Admin",
      role: "MASTER_ADMIN",
    },
  });
  console.log(`Master admin ready: ${adminEmail}`);

  for (const p of PRODUCTS) {
    const product = await prisma.product.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        slug: p.slug,
        name: p.name,
        tagline: p.tagline,
        description: p.description,
        type: p.type,
        firmness: JSON.stringify(p.firmness),
        sizes: JSON.stringify(p.sizes),
        positions: JSON.stringify(p.positions),
        features: JSON.stringify(p.features),
        basePrice: p.basePrice,
        compareAtPrice: p.compareAtPrice ?? null,
        images: JSON.stringify(p.images),
        brand: p.brand,
        materials: p.materials,
        dimensions: p.dimensions,
        isFeatured: p.isFeatured,
        isNewArrival: p.isNewArrival,
        isMidRange: p.isMidRange,
        displayOrder: p.displayOrder,
        inventory: p.inventory,
        createdBy: adminEmail,
      },
    });

    // Attach a couple of approved sample reviews to give each product a
    // realistic rating out of the gate.
    const existingReviews = await prisma.review.count({ where: { productId: product.id } });
    if (existingReviews === 0) {
      const picks = [SAMPLE_REVIEWS[Math.floor(Math.random() * SAMPLE_REVIEWS.length)], SAMPLE_REVIEWS[Math.floor(Math.random() * SAMPLE_REVIEWS.length)]];
      for (const r of picks) {
        await prisma.review.create({
          data: {
            productId: product.id,
            customerName: r!.name,
            customerEmail: r!.email,
            rating: 4 + Math.round(Math.random()),
            reviewText: r!.quote,
            status: "APPROVED",
            isVerifiedPurchase: true,
            approvedAt: new Date(),
            approvedBy: adminEmail,
          },
        });
      }
      const approved = await prisma.review.findMany({
        where: { productId: product.id, status: "APPROVED" },
        select: { rating: true },
      });
      const avg = approved.reduce((s, r) => s + r.rating, 0) / approved.length;
      await prisma.product.update({
        where: { id: product.id },
        data: { rating: Math.round(avg * 10) / 10, reviewCount: approved.length },
      });
    }
  }
  console.log(`Seeded ${PRODUCTS.length} products.`);

  for (const hero of HERO_IMAGES) {
    const existing = await prisma.heroImage.findFirst({ where: { imageUrl: hero.imageUrl } });
    if (!existing) {
      await prisma.heroImage.create({
        data: { ...hero, isActive: true, createdBy: adminEmail },
      });
    }
  }
  console.log(`Seeded ${HERO_IMAGES.length} hero images.`);

  console.log("Seed complete.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
