import product1 from "@/assets/product-1.jpg";
import product2 from "@/assets/product-2.jpg";
import product3 from "@/assets/product-3.jpg";
import product4 from "@/assets/product-4.jpg";
import catMattresses from "@/assets/cat-mattresses.jpg";
import editorial1 from "@/assets/editorial-1.jpg";

export const SIZES = ["Single", "Twin", "Full", "Queen", "King", "California King"] as const;
export type Size = (typeof SIZES)[number];

export const TYPES = ["Memory Foam", "Hybrid", "Latex", "Innerspring", "Orthopedic"] as const;
export type MattressType = (typeof TYPES)[number];

export const FIRMNESS = ["Soft", "Medium Soft", "Medium", "Medium Firm", "Firm"] as const;
export type Firmness = (typeof FIRMNESS)[number];

export const SLEEP_POSITIONS = [
  "Side Sleeper",
  "Back Sleeper",
  "Stomach Sleeper",
  "Combination Sleeper",
] as const;

export const FEATURES = [
  "Cooling",
  "Motion Isolation",
  "Pressure Relief",
  "Edge Support",
  "Organic Materials",
  "Hypoallergenic",
] as const;

export const BRANDS = ["Sleep Ortho Signature", "Sleep Ortho Studio", "Sleep Ortho Origin"] as const;

/** Size multipliers applied to a product's base (Queen) price. */
export const SIZE_MULTIPLIER: Record<Size, number> = {
  Single: 0.62,
  Twin: 0.7,
  Full: 0.85,
  Queen: 1,
  King: 1.22,
  "California King": 1.28,
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  type: MattressType;
  firmness: Firmness;
  firmnessOptions: Firmness[];
  price: number; // Queen base price in INR
  compareAt?: number;
  rating: number;
  reviews: number;
  images: string[];
  sizes: Size[];
  positions: string[];
  features: string[];
  brand: string;
  badge?: string;
  bestSeller?: boolean;
  newArrival?: boolean;
  featuredRank: number;
  materials: string;
  dimensions: string;
};

const baseImages = [product1, product2, product3, product4, catMattresses, editorial1];

export const products: Product[] = [
  {
    id: "m1",
    slug: "cloud",
    name: "Cloud Mattress",
    tagline: "Weightless comfort, layer by layer",
    description:
      "A gently cradling memory foam build that softens pressure at the shoulders and hips without losing shape.",
    type: "Memory Foam",
    firmness: "Medium Soft",
    firmnessOptions: ["Soft", "Medium Soft", "Medium"],
    price: 42900,
    compareAt: 49900,
    rating: 4.9,
    reviews: 248,
    images: [product1, product4, product2],
    sizes: [...SIZES],
    positions: ["Side Sleeper", "Combination Sleeper"],
    features: ["Pressure Relief", "Motion Isolation", "Hypoallergenic"],
    brand: "Sleep Ortho Signature",
    badge: "Best Seller",
    bestSeller: true,
    featuredRank: 1,
    materials: "Open-cell memory foam, breathable knit cover, CertiPUR foams.",
    dimensions: '28 cm profile · Queen 152 × 203 cm',
  },
  {
    id: "m2",
    slug: "signature",
    name: "Signature Mattress",
    tagline: "Our balanced everyday classic",
    description:
      "Balanced support with a quilted comfort top — designed to suit almost every sleeper in the house.",
    type: "Hybrid",
    firmness: "Medium",
    firmnessOptions: ["Medium Soft", "Medium", "Medium Firm"],
    price: 56900,
    rating: 4.8,
    reviews: 412,
    images: [product2, product1, product4],
    sizes: [...SIZES],
    positions: ["Side Sleeper", "Back Sleeper", "Combination Sleeper"],
    features: ["Edge Support", "Pressure Relief", "Cooling"],
    brand: "Sleep Ortho Signature",
    bestSeller: true,
    featuredRank: 2,
    materials: "Pocketed micro-coils, latex comfort layer, organic cotton cover.",
    dimensions: "30 cm profile · Queen 152 × 203 cm",
  },
  {
    id: "m3",
    slug: "luxe-hybrid",
    name: "Luxe Hybrid",
    tagline: "Coils and cashmere, quietly engineered",
    description:
      "Two coil systems and a plush pillow top create a hotel-suite feel with responsive, breathable support.",
    type: "Hybrid",
    firmness: "Medium Firm",
    firmnessOptions: ["Medium", "Medium Firm", "Firm"],
    price: 78900,
    compareAt: 89900,
    rating: 4.9,
    reviews: 186,
    images: [product4, product2, product1],
    sizes: [...SIZES],
    positions: ["Back Sleeper", "Combination Sleeper"],
    features: ["Edge Support", "Cooling", "Motion Isolation", "Organic Materials"],
    brand: "Sleep Ortho Signature",
    badge: "Luxury",
    featuredRank: 3,
    materials: "Dual pocketed coils, cashmere blend pillow top, natural latex.",
    dimensions: "34 cm profile · Queen 152 × 203 cm",
  },
  {
    id: "m4",
    slug: "essential",
    name: "Essential Mattress",
    tagline: "Considered comfort, honestly priced",
    description:
      "A clean, simple foam build with a supportive core — the easiest way into better sleep.",
    type: "Memory Foam",
    firmness: "Medium",
    firmnessOptions: ["Medium Soft", "Medium"],
    price: 22900,
    rating: 4.6,
    reviews: 523,
    images: [product3, product1, product4],
    sizes: ["Single", "Twin", "Full", "Queen", "King"],
    positions: ["Back Sleeper", "Stomach Sleeper"],
    features: ["Hypoallergenic", "Motion Isolation"],
    brand: "Sleep Ortho Studio",
    featuredRank: 6,
    materials: "High-resilience support foam, soft-knit removable cover.",
    dimensions: "22 cm profile · Queen 152 × 203 cm",
  },
  {
    id: "m5",
    slug: "orthopedic-support",
    name: "Orthopedic Support",
    tagline: "Firm alignment for tired backs",
    description:
      "A firmer, zoned support surface developed with physiotherapists for spinal alignment.",
    type: "Orthopedic",
    firmness: "Firm",
    firmnessOptions: ["Medium Firm", "Firm"],
    price: 64900,
    rating: 4.7,
    reviews: 297,
    images: [product2, product3, product4],
    sizes: [...SIZES],
    positions: ["Back Sleeper", "Stomach Sleeper"],
    features: ["Edge Support", "Pressure Relief", "Hypoallergenic"],
    brand: "Sleep Ortho Origin",
    featuredRank: 5,
    materials: "7-zone high-density support core, quilted bamboo cover.",
    dimensions: "26 cm profile · Queen 152 × 203 cm",
  },
  {
    id: "m6",
    slug: "cooling",
    name: "Cooling Mattress",
    tagline: "For sleepers who run warm",
    description:
      "Phase-change fibres and an airflow coil layer draw heat away through the night.",
    type: "Hybrid",
    firmness: "Medium",
    firmnessOptions: ["Medium Soft", "Medium", "Medium Firm"],
    price: 69900,
    rating: 4.8,
    reviews: 164,
    images: [product1, product2, product3],
    sizes: [...SIZES],
    positions: ["Side Sleeper", "Combination Sleeper", "Back Sleeper"],
    features: ["Cooling", "Motion Isolation", "Pressure Relief"],
    brand: "Sleep Ortho Studio",
    badge: "New",
    newArrival: true,
    featuredRank: 4,
    materials: "Phase-change cover, graphite-infused foam, airflow coils.",
    dimensions: "30 cm profile · Queen 152 × 203 cm",
  },
  {
    id: "m7",
    slug: "botanic-latex",
    name: "Botanic Latex",
    tagline: "Natural bounce, nothing synthetic",
    description:
      "GOLS-certified natural latex over organic wool for buoyant, breathable support.",
    type: "Latex",
    firmness: "Medium Firm",
    firmnessOptions: ["Medium", "Medium Firm", "Firm"],
    price: 84900,
    rating: 4.9,
    reviews: 98,
    images: [product3, product4, product2],
    sizes: ["Twin", "Full", "Queen", "King", "California King"],
    positions: ["Back Sleeper", "Combination Sleeper"],
    features: ["Organic Materials", "Cooling", "Hypoallergenic", "Edge Support"],
    brand: "Sleep Ortho Origin",
    newArrival: true,
    featuredRank: 7,
    materials: "Natural Talalay latex, organic wool, organic cotton cover.",
    dimensions: "28 cm profile · Queen 152 × 203 cm",
  },
  {
    id: "m8",
    slug: "heritage-innerspring",
    name: "Heritage Innerspring",
    tagline: "Traditional support, refined",
    description:
      "A classic tempered coil unit with a soft quilted top and reinforced perimeter.",
    type: "Innerspring",
    firmness: "Medium Firm",
    firmnessOptions: ["Medium", "Medium Firm", "Firm"],
    price: 34900,
    rating: 4.5,
    reviews: 211,
    images: [product2, product4, product1],
    sizes: ["Single", "Twin", "Full", "Queen", "King"],
    positions: ["Back Sleeper", "Stomach Sleeper"],
    features: ["Edge Support", "Cooling"],
    brand: "Sleep Ortho Studio",
    featuredRank: 9,
    materials: "Tempered Bonnell coils, cotton felt, quilted knit cover.",
    dimensions: "24 cm profile · Queen 152 × 203 cm",
  },
  {
    id: "m9",
    slug: "serene-soft",
    name: "Serene Soft",
    tagline: "A deep, sinking calm",
    description: "Our softest surface — a plush foam cradle made for dedicated side sleepers.",
    type: "Memory Foam",
    firmness: "Soft",
    firmnessOptions: ["Soft", "Medium Soft"],
    price: 47900,
    rating: 4.7,
    reviews: 132,
    images: [product1, product3, product4],
    sizes: ["Twin", "Full", "Queen", "King"],
    positions: ["Side Sleeper"],
    features: ["Pressure Relief", "Motion Isolation"],
    brand: "Sleep Ortho Signature",
    featuredRank: 8,
    materials: "Gel memory foam, plush knit cover, transition comfort layer.",
    dimensions: "27 cm profile · Queen 152 × 203 cm",
  },
  {
    id: "m10",
    slug: "atelier-grand",
    name: "Atelier Grand",
    tagline: "Our most considered build",
    description:
      "Hand-tufted, individually pocketed and finished in natural fibres — made to order.",
    type: "Hybrid",
    firmness: "Medium",
    firmnessOptions: ["Medium Soft", "Medium", "Medium Firm"],
    price: 129900,
    rating: 5,
    reviews: 46,
    images: [product4, product1, product2],
    sizes: ["Queen", "King", "California King"],
    positions: ["Side Sleeper", "Back Sleeper", "Combination Sleeper"],
    features: [
      "Organic Materials",
      "Edge Support",
      "Cooling",
      "Pressure Relief",
      "Hypoallergenic",
    ],
    brand: "Sleep Ortho Origin",
    badge: "Made to order",
    newArrival: true,
    featuredRank: 10,
    materials: "Hand-tufted horsehair, cashmere, natural latex, pocketed coils.",
    dimensions: "36 cm profile · Queen 152 × 203 cm",
  },
  {
    id: "m11",
    slug: "guest-room",
    name: "Guest Room Essential",
    tagline: "Comfort for everyone else",
    description: "A compact, easy-care foam mattress that keeps guest rooms genuinely comfortable.",
    type: "Memory Foam",
    firmness: "Medium",
    firmnessOptions: ["Medium"],
    price: 18900,
    rating: 4.4,
    reviews: 318,
    images: [product3, product1, product2],
    sizes: ["Single", "Twin", "Full", "Queen"],
    positions: ["Back Sleeper", "Combination Sleeper"],
    features: ["Hypoallergenic"],
    brand: "Sleep Ortho Studio",
    featuredRank: 12,
    materials: "Support foam core, washable soft-knit cover.",
    dimensions: "20 cm profile · Queen 152 × 203 cm",
  },
  {
    id: "m12",
    slug: "align-ortho-plus",
    name: "Align Ortho Plus",
    tagline: "Zoned relief where you need it",
    description:
      "Firm zoned support with a pressure-relieving latex top layer for demanding backs.",
    type: "Orthopedic",
    firmness: "Firm",
    firmnessOptions: ["Medium Firm", "Firm"],
    price: 74900,
    rating: 4.8,
    reviews: 121,
    images: [product2, product1, product3],
    sizes: ["Twin", "Full", "Queen", "King", "California King"],
    positions: ["Back Sleeper", "Stomach Sleeper", "Combination Sleeper"],
    features: ["Edge Support", "Pressure Relief", "Organic Materials"],
    brand: "Sleep Ortho Origin",
    featuredRank: 11,
    materials: "Zoned support core, natural latex top, organic cotton cover.",
    dimensions: "29 cm profile · Queen 152 × 203 cm",
  },
];

export const priceForSize = (base: number, size: Size) =>
  Math.round((base * SIZE_MULTIPLIER[size]) / 100) * 100;

export const formatINR = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);

export const layers = [
  {
    name: "Premium breathable cover",
    copy: "A soft, GOTS-certified cotton knit that lets air and moisture move freely.",
  },
  {
    name: "Cooling comfort layer",
    copy: "Phase-change fibres absorb excess warmth so the surface stays temperature-neutral.",
  },
  {
    name: "Memory foam",
    copy: "Open-cell foam contours to shoulders and hips, easing pressure points.",
  },
  {
    name: "Support layer",
    copy: "A responsive transition layer that keeps the spine in natural alignment.",
  },
  {
    name: "Reinforced edge support",
    copy: "A firmer perimeter so you can use the whole surface — and sit comfortably.",
  },
  {
    name: "Base layer",
    copy: "A high-density foundation that holds the structure for a decade of nights.",
  },
];

export const reviews = [
  {
    quote: "From the first night, I noticed the difference. No more waking at 3am.",
    name: "Ananya R.",
    location: "Bengaluru",
  },
  {
    quote: "My shoulder pain eased within two weeks. The Cloud is exactly as described.",
    name: "Rohit M.",
    location: "Mumbai",
  },
  {
    quote: "We share a bed and I no longer feel a thing when he turns over.",
    name: "Sara K.",
    location: "Delhi",
  },
  {
    quote: "Delivery was calm and careful, and the trial made the decision effortless.",
    name: "Vikram S.",
    location: "Pune",
  },
  {
    quote: "It feels like a hotel bed, except better — and it stays cool all night.",
    name: "Meera J.",
    location: "Chennai",
  },
  {
    quote: "Beautifully made. You can feel the quality the moment you sit on it.",
    name: "Daniel P.",
    location: "Goa",
  },
];

export const collections = [
  { title: "Mattresses", copy: "Find your perfect sleep", to: "/mattresses" },
  { title: "Find Your Perfect Match", copy: "Complete your sleep space", to: "/mattresses" },
];
