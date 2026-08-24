import { Link } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useStore } from "@/lib/store";
import { useProducts } from "@/hooks/useProducts";
import { formatINR } from "@/data/products";

const POPULAR = ["King Mattress", "Cooling Mattress", "Orthopedic Mattress", "Hybrid Mattress"];

export function SearchOverlay() {
  const { searchOpen, setSearchOpen } = useStore();
  const [query, setQuery] = useState("");
  const { data } = useProducts({ take: 100 });

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return (data?.products ?? [])
      .filter((p) =>
        [p.name, p.type, p.firmness, p.tagline, ...p.features, ...p.sizes]
          .join(" ")
          .toLowerCase()
          .includes(q),
      )
      .slice(0, 6);
  }, [query, data]);

  return (
    <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
      <DialogContent
        className="top-0 max-h-dvh w-full max-w-none translate-y-0 gap-0 overflow-y-auto rounded-none border-0 border-b border-border bg-background p-0 shadow-none sm:rounded-none"
      >
        <DialogTitle className="sr-only">Search</DialogTitle>
        <div className="shell py-10 sm:py-14">
          <div className="mx-auto max-w-3xl">
            <label className="flex items-center gap-3 border-b border-input pb-3">
              <Search className="size-5 shrink-0 text-muted-foreground" strokeWidth={1.25} />
              <span className="sr-only">Search products</span>
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search mattresses, pillows, bedding..."
                className="font-display w-full bg-transparent text-2xl outline-none placeholder:text-muted-foreground sm:text-3xl"
              />
            </label>

            {results.length === 0 ? (
              <div className="mt-8">
                <p className="eyebrow">Popular searches</p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {POPULAR.map((term) => (
                    <li key={term}>
                      <button
                        type="button"
                        onClick={() => setQuery(term)}
                        className="min-h-11 border border-input px-4 text-sm transition-colors hover:bg-secondary"
                      >
                        {term}
                      </button>
                    </li>
                  ))}
                </ul>
                {query && (
                  <p className="mt-8 text-sm text-muted-foreground">
                    No products match “{query}”.
                  </p>
                )}
              </div>
            ) : (
              <ul className="mt-8 divide-y divide-border">
                {results.map((p) => (
                  <li key={p.id}>
                    <Link
                      to="/mattresses/$slug"
                      params={{ slug: p.slug }}
                      onClick={() => setSearchOpen(false)}
                      className="flex items-center gap-4 py-4 transition-opacity hover:opacity-70"
                    >
                      <img
                        src={p.images[0]}
                        alt=""
                        loading="lazy"
                        width={120}
                        height={120}
                        className="bg-secondary size-16 object-cover"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="font-display block truncate text-lg">{p.name}</span>
                        <span className="block truncate text-sm text-muted-foreground">
                          {p.type} · {p.firmness}
                        </span>
                      </span>
                      <span className="text-sm whitespace-nowrap">{formatINR(p.price)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
