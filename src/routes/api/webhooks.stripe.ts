import { createFileRoute } from "@tanstack/react-router";
import type Stripe from "stripe";
import { constructWebhookEvent, processPaymentSuccess, processPaymentFailure } from "@/backend/payment";

export const Route = createFileRoute("/api/webhooks/stripe")({
  server: {
    handlers: {
      /**
       * POST /api/webhooks/stripe — the source of truth for payment status.
       * Verifies the Stripe-Signature header against the raw body before
       * trusting anything in the payload. Excluded from the app's CSRF
       * middleware (src/start.ts) since this is a legitimate cross-site
       * POST from Stripe's servers, authenticated by signature instead.
       */
      POST: async ({ request }) => {
        const signature = request.headers.get("stripe-signature");
        if (!signature) {
          return Response.json({ error: "Missing Stripe-Signature header" }, { status: 400 });
        }

        const rawBody = await request.text();

        let event: Stripe.Event;
        try {
          event = constructWebhookEvent(rawBody, signature);
        } catch (error) {
          console.error("Stripe webhook signature verification failed:", error);
          return Response.json({ error: "Invalid signature" }, { status: 400 });
        }

        try {
          switch (event.type) {
            case "payment_intent.succeeded": {
              const intent = event.data.object as Stripe.PaymentIntent;
              const orderId = intent.metadata["orderId"];
              if (orderId) {
                await processPaymentSuccess(orderId, intent.id, "stripe");
              }
              break;
            }
            case "payment_intent.payment_failed": {
              const intent = event.data.object as Stripe.PaymentIntent;
              const orderId = intent.metadata["orderId"];
              if (orderId) {
                await processPaymentFailure(
                  orderId,
                  intent.last_payment_error?.message ?? "Payment failed"
                );
              }
              break;
            }
            case "payment_intent.canceled": {
              const intent = event.data.object as Stripe.PaymentIntent;
              const orderId = intent.metadata["orderId"];
              if (orderId) {
                await processPaymentFailure(orderId, "Payment cancelled");
              }
              break;
            }
            default:
              break; // Unhandled event types are ignored, not errors.
          }
        } catch (error) {
          // Stripe retries on non-2xx, so log but still ack receipt of a
          // validly-signed event to avoid infinite retry storms once we've
          // already recorded the intent — the DB update itself is
          // idempotent so a genuine transient failure is safe to retry.
          console.error("Error handling Stripe webhook event:", error);
          return Response.json({ error: "Webhook handler error" }, { status: 500 });
        }

        return Response.json({ received: true });
      },
    },
  },
});
