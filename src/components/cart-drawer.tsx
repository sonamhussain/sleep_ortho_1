import { Link, useNavigate } from "@tanstack/react-router";
import { Minus, Plus, X } from "lucide-react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useStore } from "@/lib/store";
import { formatINR, priceForSize } from "@/data/products";

const FREE_SHIPPING_AT = 25000;

export function CartDrawer() {
  const { cart, cartOpen, setCartOpen, setQty, removeLine, subtotal } = useStore();
  const navigate = useNavigate();
  const remaining = Math.max(0, FREE_SHIPPING_AT - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_AT) * 100);

  return (
    <Sheet open={cartOpen} onOpenChange={setCartOpen}>
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 bg-background p-0 sm:max-w-md"
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-5 sm:px-6">
          <SheetTitle className="font-display text-xl">Your Bag</SheetTitle>
        </div>

        {cart.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <p className="text-sm text-muted-foreground">Your bag is empty.</p>
            <Link
              to="/mattresses"
              onClick={() => setCartOpen(false)}
              className="bg-primary text-primary-foreground min-h-11 px-6 text-[0.7rem] leading-[2.75rem] tracking-[0.18em] uppercase"
            >
              Shop Mattresses
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 sm:px-6">
              <ul className="divide-y divide-border">
                {cart.map((line) => {
                  const price = priceForSize(line.price, line.size);
                  return (
                    <li key={line.key} className="flex gap-4 py-5">
                      <img
                        src={line.image}
                        alt={line.name}
                        loading="lazy"
                        width={200}
                        height={200}
                        className="bg-secondary size-20 shrink-0 object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display truncate text-base">{line.name}</h3>
                          <button
                            type="button"
                            onClick={() => removeLine(line.key)}
                            aria-label={`Remove ${line.name}`}
                            className="grid size-8 shrink-0 place-items-center text-muted-foreground hover:text-foreground"
                          >
                            <X className="size-4" strokeWidth={1.25} />
                          </button>
                        </div>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {line.size} · {line.firmness}
                        </p>
                        <div className="mt-3 flex items-center justify-between gap-3">
                          <div className="flex items-center border border-input">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() => setQty(line.key, line.qty - 1)}
                              className="grid size-9 place-items-center hover:bg-secondary"
                            >
                              <Minus className="size-3.5" strokeWidth={1.25} />
                            </button>
                            <span className="w-8 text-center text-sm">{line.qty}</span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              onClick={() => setQty(line.key, line.qty + 1)}
                              className="grid size-9 place-items-center hover:bg-secondary"
                            >
                              <Plus className="size-3.5" strokeWidth={1.25} />
                            </button>
                          </div>
                          <p className="text-sm">{formatINR(price * line.qty)}</p>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="border-t border-border px-5 py-5 sm:px-6">
              <p className="text-xs text-muted-foreground">
                {remaining > 0
                  ? `You're ${formatINR(remaining)} away from free shipping.`
                  : "You've unlocked free shipping."}
              </p>
              <div className="bg-secondary mt-2 h-1 w-full overflow-hidden">
                <div
                  className="bg-primary h-full transition-all duration-700"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="mt-5 flex items-center justify-between">
                <span className="eyebrow">Subtotal</span>
                <span className="font-display text-xl">{formatINR(subtotal)}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate({ to: "/checkout" });
                }}
                className="bg-primary text-primary-foreground mt-4 min-h-12 w-full text-[0.72rem] tracking-[0.18em] uppercase transition-opacity hover:opacity-85"
              >
                Checkout
              </button>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="link-underline mx-auto mt-4 block text-xs tracking-[0.14em] text-muted-foreground uppercase"
              >
                Continue Shopping
              </button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
