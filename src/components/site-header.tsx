import { Link } from "@tanstack/react-router";
import { Heart, Menu, Search, ShoppingBag, User } from "lucide-react";
import { useEffect, useState } from "react";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const NAV = [
  { label: "Shop", to: "/mattresses" },
  { label: "Mattresses", to: "/mattresses" },
  { label: "Find Your Perfect Match", to: "/mattresses" },
  { label: "Our Story", to: "/story" },
];

export function SiteHeader() {
  const { count, setCartOpen, setSearchOpen, wishlist } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-50">
      <div
        className={cn(
          "overflow-hidden bg-primary text-primary-foreground transition-all duration-500",
          scrolled ? "max-h-0 opacity-0" : "max-h-12 opacity-100",
        )}
      >
        <p className="shell py-2 text-center text-[0.65rem] tracking-[0.2em] uppercase sm:text-[0.7rem]">
          Free Shipping · 100-Night Trial · 10-Year Warranty
        </p>
      </div>

      <div
        className={cn(
          "border-b border-border/70 bg-background/85 backdrop-blur-md transition-all duration-500",
          scrolled ? "py-2" : "py-4",
        )}
      >
        <div className="shell grid grid-cols-[auto_1fr_auto] items-center gap-4">
          <div className="flex min-w-0 items-center gap-1">
            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger
                aria-label="Open menu"
                className="inline-flex size-11 items-center justify-center lg:hidden"
              >
                <Menu className="size-5" strokeWidth={1.25} />
              </SheetTrigger>
              <SheetContent side="left" className="w-[86vw] max-w-sm bg-background p-0">
                <SheetTitle className="sr-only">Menu</SheetTitle>
                <nav className="flex flex-col gap-1 px-6 pt-14 pb-8">
                  {NAV.map((item) => (
                    <Link
                      key={item.label}
                      to={item.to}
                      onClick={() => setMenuOpen(false)}
                      className="font-display border-b border-border/60 py-4 text-2xl"
                    >
                      {item.label}
                    </Link>
                  ))}
                  <Link
                    to="/finder"
                    onClick={() => setMenuOpen(false)}
                    className="font-display py-4 text-2xl"
                  >
                    Mattress Finder
                  </Link>
                </nav>
              </SheetContent>
            </Sheet>

            <Link
              to="/"
              className="font-display hidden text-2xl leading-none tracking-[0.24em] uppercase lg:block"
            >
              Sleep Ortho
            </Link>
          </div>

          <nav
            aria-label="Main"
            className="hidden items-center justify-center gap-7 lg:flex xl:gap-9"
          >
            {NAV.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                activeProps={{ className: "text-foreground" }}
                className="link-underline text-[0.72rem] tracking-[0.18em] text-muted-foreground uppercase transition-colors hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <Link
            to="/"
            className="font-display justify-self-center text-xl leading-none tracking-[0.24em] uppercase lg:hidden"
          >
            Sleep Ortho
          </Link>

          <div className="flex items-center justify-end gap-0.5">
            <button
              type="button"
              aria-label="Search"
              onClick={() => setSearchOpen(true)}
              className="inline-flex size-11 items-center justify-center transition-opacity hover:opacity-60"
            >
              <Search className="size-[1.05rem]" strokeWidth={1.25} />
            </button>
            <Link
              to="/account"
              aria-label="Account"
              className="hidden size-11 items-center justify-center transition-opacity hover:opacity-60 sm:inline-flex"
            >
              <User className="size-[1.05rem]" strokeWidth={1.25} />
            </Link>
            <Link
              to="/wishlist"
              aria-label={`Wishlist, ${wishlist.length} items`}
              className="relative hidden size-11 items-center justify-center transition-opacity hover:opacity-60 sm:inline-flex"
            >
              <Heart className="size-[1.05rem]" strokeWidth={1.25} />
              {wishlist.length > 0 && (
                <span className="bg-clay absolute top-2 right-2 size-1.5 rounded-full" />
              )}
            </Link>
            <button
              type="button"
              aria-label={`Shopping bag, ${count} items`}
              onClick={() => setCartOpen(true)}
              className="relative inline-flex size-11 items-center justify-center transition-opacity hover:opacity-60"
            >
              <ShoppingBag className="size-[1.05rem]" strokeWidth={1.25} />
              {count > 0 && (
                <span className="bg-primary text-primary-foreground absolute top-1.5 right-1 grid size-4 place-items-center rounded-full text-[0.6rem]">
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
