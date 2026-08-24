import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { loadStripe, type Stripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { useStore } from "@/lib/store";
import { formatINR, priceForSize } from "@/data/products";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [{ title: "Checkout — SLEEP ORTHO" }, { name: "robots", content: "noindex" }],
  }),
  component: CheckoutPage,
});

let stripePromise: Promise<Stripe | null> | null = null;
function getStripe() {
  const key = import.meta.env["VITE_STRIPE_PUBLISHABLE_KEY"] as string | undefined;
  if (!key) return null;
  if (!stripePromise) stripePromise = loadStripe(key);
  return stripePromise;
}

interface Address {
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

const EMPTY_ADDRESS: Address = { street: "", city: "", state: "", postalCode: "", country: "India" };

function CheckoutPage() {
  const { cart, subtotal } = useStore();
  const navigate = useNavigate();
  const [address, setAddress] = useState<Address>(EMPTY_ADDRESS);
  const [phone, setPhone] = useState("");
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<{ id: string; total: number } | null>(null);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [paymentUnavailable, setPaymentUnavailable] = useState(false);

  if (cart.length === 0 && !order) {
    return (
      <div className="shell section-y text-center">
        <h1 className="display-lg">Your bag is empty</h1>
        <Link
          to="/mattresses"
          className="bg-primary text-primary-foreground mt-8 inline-block min-h-12 px-8 text-[0.72rem] leading-[3rem] tracking-[0.18em] uppercase"
        >
          Shop Mattresses
        </Link>
      </div>
    );
  }

  const placeOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setPlacing(true);
    setError("");
    try {
      const orderRes = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.map((line) => ({
            productId: line.productId,
            quantity: line.qty,
            size: line.size,
            firmness: line.firmness,
          })),
          total: subtotal,
          customerPhone: phone,
          shippingAddress: address,
        }),
      });

      if (orderRes.status === 401) {
        setError("Please sign in to place an order.");
        return;
      }
      if (!orderRes.ok) {
        const body = await orderRes.json().catch(() => ({}));
        throw new Error(body.error || "Failed to create order");
      }
      const createdOrder = await orderRes.json();
      setOrder({ id: createdOrder.id, total: createdOrder.total });

      const paymentRes = await fetch(`/api/orders/${createdOrder.id}/payment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      if (paymentRes.status === 503) {
        setPaymentUnavailable(true);
        return;
      }
      if (!paymentRes.ok) {
        const body = await paymentRes.json().catch(() => ({}));
        throw new Error(body.error || "Failed to start payment");
      }
      const { clientSecret: secret } = await paymentRes.json();
      setClientSecret(secret);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setPlacing(false);
    }
  };

  if (order && paymentUnavailable) {
    return (
      <div className="shell section-y mx-auto max-w-lg text-center">
        <h1 className="display-md">Order received</h1>
        <p className="mt-4 text-muted-foreground">
          Your order <span className="font-mono">{order.id.slice(0, 10)}</span> for{" "}
          {formatINR(order.total / 100)} has been created and is awaiting payment. Online payment
          isn't configured on this environment yet — our team will follow up to complete payment
          collection.
        </p>
        <Link
          to="/"
          className="bg-primary text-primary-foreground mt-8 inline-block min-h-12 px-8 text-[0.72rem] leading-[3rem] tracking-[0.18em] uppercase"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  if (order && clientSecret) {
    const stripe = getStripe();
    if (!stripe) {
      return (
        <div className="shell section-y mx-auto max-w-lg text-center">
          <p className="text-muted-foreground">Payment UI is unavailable (missing publishable key).</p>
        </div>
      );
    }
    return (
      <div className="shell section-y mx-auto max-w-lg">
        <h1 className="display-md">Payment</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Order {order.id.slice(0, 10)} · {formatINR(order.total / 100)}
        </p>
        <Elements stripe={stripe} options={{ clientSecret }}>
          <PaymentForm orderId={order.id} />
        </Elements>
      </div>
    );
  }

  return (
    <div className="shell section-y grid gap-12 lg:grid-cols-[1fr_22rem]">
      <div>
        <h1 className="display-lg">Checkout</h1>
        {error && (
          <div className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
        )}
        <form onSubmit={placeOrder} className="mt-8 space-y-5">
          <div>
            <label className="eyebrow">Street Address</label>
            <input
              required
              value={address.street}
              onChange={(e) => setAddress({ ...address, street: e.target.value })}
              className="mt-2 min-h-12 w-full border border-input bg-transparent px-4 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="eyebrow">City</label>
              <input
                required
                value={address.city}
                onChange={(e) => setAddress({ ...address, city: e.target.value })}
                className="mt-2 min-h-12 w-full border border-input bg-transparent px-4 text-sm"
              />
            </div>
            <div>
              <label className="eyebrow">State</label>
              <input
                required
                value={address.state}
                onChange={(e) => setAddress({ ...address, state: e.target.value })}
                className="mt-2 min-h-12 w-full border border-input bg-transparent px-4 text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="eyebrow">Postal Code</label>
              <input
                required
                value={address.postalCode}
                onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
                className="mt-2 min-h-12 w-full border border-input bg-transparent px-4 text-sm"
              />
            </div>
            <div>
              <label className="eyebrow">Phone</label>
              <input
                required
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-2 min-h-12 w-full border border-input bg-transparent px-4 text-sm"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={placing}
            className="bg-primary text-primary-foreground mt-4 min-h-12 w-full text-[0.72rem] tracking-[0.18em] uppercase transition-opacity hover:opacity-85 disabled:opacity-60"
          >
            {placing ? "Placing order..." : "Continue to Payment"}
          </button>
          <p className="text-xs text-muted-foreground">
            Not signed in yet?{" "}
            <Link to="/account" className="link-underline">
              Sign in
            </Link>{" "}
            first — orders are tied to your account.
          </p>
        </form>
      </div>

      <aside className="h-fit border border-border p-6">
        <h2 className="eyebrow">Order Summary</h2>
        <ul className="mt-4 space-y-3">
          {cart.map((line) => (
            <li key={line.key} className="flex justify-between gap-3 text-sm">
              <span className="text-muted-foreground">
                {line.name} × {line.qty}
                <br />
                <span className="text-xs">
                  {line.size} · {line.firmness}
                </span>
              </span>
              <span>{formatINR(priceForSize(line.price, line.size) * line.qty)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex justify-between border-t border-border pt-4 font-display text-lg">
          <span>Total</span>
          <span>{formatINR(subtotal)}</span>
        </div>
      </aside>
    </div>
  );
}

function PaymentForm({ orderId }: { orderId: string }) {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();
  const { setQty, cart } = useStore();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // Clear the cart the moment we reach the payment step — the order is
    // already created server-side with a frozen snapshot of these items.
    cart.forEach((line) => setQty(line.key, 0));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setSubmitting(true);
    setError("");

    const { error: stripeError, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: "if_required",
    });

    if (stripeError) {
      setError(stripeError.message || "Payment failed");
      setSubmitting(false);
      return;
    }

    if (paymentIntent?.status === "succeeded") {
      await fetch(`/api/orders/${orderId}/confirm-payment`, { method: "POST" });
      navigate({ to: "/" });
    } else {
      setError("Payment did not complete. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-6">
      <PaymentElement />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={!stripe || submitting}
        className="bg-primary text-primary-foreground min-h-12 w-full text-[0.72rem] tracking-[0.18em] uppercase transition-opacity hover:opacity-85 disabled:opacity-60"
      >
        {submitting ? "Processing..." : "Pay Now"}
      </button>
    </form>
  );
}
