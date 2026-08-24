import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { priceForSize, type Firmness, type Size } from "@/data/products";

export type CartLine = {
  key: string;
  productId: string;
  name: string;
  image: string;
  /** Queen-size base price in rupees — matches priceForSize's expected input. */
  price: number;
  size: Size;
  firmness: Firmness;
  qty: number;
};

type StoreValue = {
  cart: CartLine[];
  wishlist: string[];
  cartOpen: boolean;
  searchOpen: boolean;
  setCartOpen: (v: boolean) => void;
  setSearchOpen: (v: boolean) => void;
  addToCart: (
    product: { id: string; name: string; images: string[]; price: number },
    size: Size,
    firmness: Firmness,
    qty?: number,
  ) => void;
  setQty: (key: string, qty: number) => void;
  removeLine: (key: string) => void;
  toggleWishlist: (productId: string) => void;
  subtotal: number;
  count: number;
};

const StoreContext = createContext<StoreValue | null>(null);

const STORAGE_KEY = "sleep-ortho-store-v2";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { cart?: CartLine[]; wishlist?: string[] };
        setCart(parsed.cart ?? []);
        setWishlist(parsed.wishlist ?? []);
      }
    } catch {
      /* ignore */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ cart, wishlist }));
  }, [cart, wishlist, hydrated]);

  const addToCart = useCallback(
    (
      product: { id: string; name: string; images: string[]; price: number },
      size: Size,
      firmness: Firmness,
      qty = 1,
    ) => {
      const key = `${product.id}-${size}-${firmness}`;
      setCart((prev) => {
        const existing = prev.find((l) => l.key === key);
        if (existing) {
          return prev.map((l) => (l.key === key ? { ...l, qty: l.qty + qty } : l));
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            name: product.name,
            image: product.images[0] ?? "",
            price: product.price,
            size,
            firmness,
            qty,
          },
        ];
      });
      toast.success("Added to bag", { description: `${product.name} · ${size} · ${firmness}` });
      setCartOpen(true);
    },
    [],
  );

  const setQty = useCallback((key: string, qty: number) => {
    setCart((prev) =>
      qty <= 0
        ? prev.filter((l) => l.key !== key)
        : prev.map((l) => (l.key === key ? { ...l, qty } : l)),
    );
  }, []);

  const removeLine = useCallback((key: string) => {
    setCart((prev) => prev.filter((l) => l.key !== key));
  }, []);

  const toggleWishlist = useCallback((productId: string) => {
    setWishlist((prev) => {
      const has = prev.includes(productId);
      toast(has ? "Removed from wishlist" : "Saved to wishlist");
      return has ? prev.filter((id) => id !== productId) : [...prev, productId];
    });
  }, []);

  const subtotal = useMemo(
    () => cart.reduce((sum, line) => sum + priceForSize(line.price, line.size) * line.qty, 0),
    [cart],
  );

  const count = useMemo(() => cart.reduce((n, l) => n + l.qty, 0), [cart]);

  const value = useMemo(
    () => ({
      cart,
      wishlist,
      cartOpen,
      searchOpen,
      setCartOpen,
      setSearchOpen,
      addToCart,
      setQty,
      removeLine,
      toggleWishlist,
      subtotal,
      count,
    }),
    [
      cart,
      wishlist,
      cartOpen,
      searchOpen,
      addToCart,
      setQty,
      removeLine,
      toggleWishlist,
      subtotal,
      count,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
