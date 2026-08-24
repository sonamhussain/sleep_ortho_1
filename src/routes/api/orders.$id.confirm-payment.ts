import { createFileRoute } from "@tanstack/react-router";
import prisma from "@/backend/db";
import { requireSession, isAuthResponse } from "@/backend/auth-guard";
import { retrievePaymentIntentStatus, processPaymentSuccess } from "@/backend/payment";

export const Route = createFileRoute("/api/orders/$id/confirm-payment")({
  server: {
    handlers: {
      /**
       * POST /api/orders/:id/confirm-payment
       * CRITICAL: re-fetches the PaymentIntent status directly from Stripe's
       * API rather than trusting any client-supplied "success" flag — a
       * request body alone can never mark an order as paid. The webhook
       * (api/webhooks.stripe.ts) is still the source of truth for cases
       * where the browser never calls back (closed tab, network drop);
       * this endpoint only gives the customer immediate feedback.
       */
      POST: async ({ params }) => {
        const session = requireSession();
        if (isAuthResponse(session)) return session;

        const order = await prisma.order.findUnique({ where: { id: params.id } });
        if (!order) return Response.json({ error: "Order not found" }, { status: 404 });
        if (order.userId !== session.userId) {
          return Response.json({ error: "Not authorized for this order" }, { status: 403 });
        }

        if (order.paymentStatus === "COMPLETED") {
          return Response.json({ success: true, order });
        }

        if (!order.transactionId) {
          return Response.json({ error: "No payment has been initiated for this order" }, {
            status: 400,
          });
        }

        try {
          const { status, metadata } = await retrievePaymentIntentStatus(order.transactionId);
          if (metadata["orderId"] !== order.id) {
            return Response.json({ error: "Payment intent does not match this order" }, {
              status: 400,
            });
          }
          if (status !== "succeeded") {
            return Response.json({ success: false, status }, { status: 202 });
          }

          const updated = await processPaymentSuccess(order.id, order.transactionId, "stripe");
          return Response.json({ success: true, order: updated });
        } catch (error) {
          console.error("Error confirming payment:", error);
          return Response.json({ error: "Failed to confirm payment" }, { status: 500 });
        }
      },
    },
  },
});
