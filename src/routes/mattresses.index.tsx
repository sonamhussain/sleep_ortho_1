import { createFileRoute } from "@tanstack/react-router";
import { SlidersHorizontal, X } from "lucide-react";
import { useMemo, useState } from "react";
import { ProductCard } from "@/components/product-card";
import { Reveal } from "@/components/reveal";
import {
  FilterPanel,
  PRICE_MAX,
  PRICE_MIN,
  emptyFilters,
  type FilterState,
} from "@/components/filter-panel";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useProducts } from "@/hooks/useProducts";

export const Route = createFileRoute("/mattresses/")({
  head: () => ({
    meta: [
      { title: "Shop Mattresses — SLEEP ORTHO" },
      {
        name: "description",
        content:
          "Browse SLEEP ORTHO's memory foam, hybrid, latex and orthopedic mattresses. Filter by size, firmness, sleep position and price.",
      },
      { property: "og:title", content: "Shop Mattresses — SLEEP ORTHO" },
      {
        property: "og:description",
        content: "Premium mattresses designed for every sleeper, with a 100-night trial.",
      },
    ],
  }),
  component: MattressesPage,
});

const SORTS = [
  "Featured",
  "Best Selling",
  "Price: Low to High",
  "Price: High to Low",
  "Highest Rated",
  "Newest",
] as const;

type SortKey = (typeof SORTS)[number];
type Key = Exclude<keyof FilterState, "price">;

function MattressesPage() {
  const [filters, setFilters] = useState<FilterState>(emptyFilters);
  const [sort, setSort] = useState<SortKey>("Featured");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { data, isLoading } = useProducts({ take: 100 });
  const products = data?.products ?? [];

  const toggle = (key: Key, option: string) =>
    setFilters((prev) => ({
      ...prev,
      [key]: prev[key].includes(option)
        ? prev[key].filter((v) => v !== option)
        : [...prev[key], option],
    }));

  const setPrice = (price: [number, number]) => setFilters((prev) => ({ ...prev, price }));
  const clear = () => setFilters(emptyFilters());

  const activeCount =
    filters.sizes.length +
    filters.types.length +
    filters.firmness.length +
    filters.positions.length +
    filters.features.length +
    filters.brands.length +
    (filters.price[0] !== PRICE_MIN || filters.price[1] !== PRICE_MAX ? 1 : 0);

  const visible = useMemo(() => {
    const list = products.filter((p) => {
      if (filters.sizes.length && !filters.sizes.some((s) => p.sizes.includes(s as never)))
        return false;
      if (filters.types.length && !filters.types.includes(p.type)) return false;
      if (
        filters.firmness.length &&
        !p.firmnessOptions.some((f) => filters.firmness.includes(f))
      )
        return false;
      if (filters.positions.length && !filters.positions.some((s) => p.positions.includes(s)))
        return false;
      if (filters.features.length && !filters.features.every((f) => p.features.includes(f)))
        return false;
      if (filters.brands.length && !filters.brands.includes(p.brand)) return false;
      if (p.price < filters.price[0] || p.price > filters.price[1]) return false;
      return true;
    });

    const sorted = [...list];
    switch (sort) {
      case "Best Selling":
        sorted.sort((a, b) => b.reviews - a.reviews);
        break;
      case "Price: Low to High":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "Price: High to Low":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "Highest Rated":
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      case "Newest":
        sorted.sort((a, b) => Number(!!b.newArrival) - Number(!!a.newArrival));
        break;
      default:
        sorted.sort((a, b) => a.featuredRank - b.featuredRank);
    }
    return sorted;
  }, [filters, sort, products]);

  return (
    <div className="shell pt-10 pb-20 sm:pt-14">
      <Reveal as="header" className="max-w-2xl">
        <p className="eyebrow">The Collection</p>
        <h1 className="display-lg mt-4">Find Your Perfect Mattress</h1>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">
          Designed for every sleeper, every body, and every kind of comfort.
        </p>
      </Reveal>

      <div className="mt-12 grid gap-10 lg:grid-cols-[16rem_minmax(0,1fr)] xl:grid-cols-[18rem_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <div className="sticky top-28 max-h-[calc(100dvh-9rem)] overflow-y-auto pr-2 pb-8">
            <FilterPanel
              filters={filters}
              onToggle={toggle}
              onPrice={setPrice}
              onClear={clear}
            />
          </div>
        </aside>

        <section aria-label="Products">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border pb-4">
            <p className="text-sm text-muted-foreground">
              {visible.length} {visible.length === 1 ? "Mattress" : "Mattresses"}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="inline-flex min-h-11 items-center gap-2 border border-input px-4 text-[0.68rem] tracking-[0.16em] uppercase lg:hidden"
              >
                <SlidersHorizontal className="size-4" strokeWidth={1.25} />
                Filter &amp; Sort
                {activeCount > 0 && <span className="text-clay">({activeCount})</span>}
              </button>
              <label className="hidden items-center gap-2 lg:flex">
                <span className="eyebrow">Sort by</span>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortKey)}
                  className="min-h-11 border border-input bg-transparent px-3 text-sm"
                >
                  {SORTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {isLoading ? (
            <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="bg-secondary/50 aspect-4/5 animate-pulse" />
              ))}
            </div>
          ) : visible.length === 0 ? (
            <div className="py-24 text-center">
              <p className="font-display text-2xl">No mattresses match those filters.</p>
              <button
                type="button"
                onClick={clear}
                className="link-underline mt-4 text-sm text-muted-foreground"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-3 xl:grid-cols-4">
              {visible.map((p, i) => (
                <Reveal key={p.id} delay={(i % 4) * 60}>
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>
          )}
        </section>
      </div>

      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent
          side="bottom"
          className="flex h-[92dvh] flex-col gap-0 rounded-t-xl bg-background p-0"
        >
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <SheetTitle className="font-display text-xl">Filter &amp; Sort</SheetTitle>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close filters"
              className="grid size-11 place-items-center"
            >
              <X className="size-5" strokeWidth={1.25} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-5 pb-6">
            <div className="border-b border-border py-5">
              <span className="eyebrow">Sort by</span>
              <div className="mt-3 flex flex-wrap gap-2">
                {SORTS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSort(s)}
                    aria-pressed={sort === s}
                    className={`min-h-11 border px-3 text-xs ${
                      sort === s
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-input text-muted-foreground"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <div className="pt-4">
              <FilterPanel
                filters={filters}
                onToggle={toggle}
                onPrice={setPrice}
                onClear={clear}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 border-t border-border px-5 py-4">
            <button
              type="button"
              onClick={clear}
              className="min-h-12 border border-input text-[0.7rem] tracking-[0.18em] uppercase"
            >
              Clear All
            </button>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="bg-primary text-primary-foreground min-h-12 text-[0.7rem] tracking-[0.18em] uppercase"
            >
              Apply Filters ({visible.length})
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
