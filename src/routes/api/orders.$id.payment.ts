import { createFileRoute } from "@tanstack/react-router";
import prisma from "@/backend/db";
import { requireSession, isAuthResponse } from "@/backend/auth-guard";
import { createPaymentIntent, isPaymentGatewayEnabled } from "@/backend/payment";

export const Route = createFileRoute("/api/orders/$id/payment")({
  server: {
    handlers: {
      /** POST /api/orders/:id/payment — create a Stripe PaymentIntent for this order. */
      POST: async ({ params }) => {
        const session = requireSession();
        if (isAuthResponse(session)) return session;

        if (!isPaymentGatewayEnabled()) {
          return Response.json(
            { error: "Payment gateway is not configured yet. Set STRIPE_SECRET_KEY and ENABLE_PAYMENT_GATEWAY=true." },
            { status: 503 }
          );
        }

        const order = await prisma.order.findUnique({ where: { id: params.id } });
        if (!order) return Response.json({ error: "Order not found" }, { status: 404 });
        if (order.userId !== session.userId) {
          return Response.json({ error: "Not authorized for this order" }, { status: 403 });
        }
        if (order.paymentStatus !== "PENDING") {
          return Response.json({ error: "Order already paid or cancelled" }, { status: 400 });
        }

        try {
          const { clientSecret, paymentIntentId } = await createPaymentIntent(order.id, order.total);
          await prisma.order.update({
            where: { id: order.id },
            data: { transactionId: paymentIntentId },
          });
          return Response.json({ clientSecret, paymentIntentId, amount: order.total, currency: "inr" });
        } catch (error) {
          console.error("Error creating payment intent:", error);
          return Response.json({ error: "Failed to initiate payment" }, { status: 500 });
        }
      },
    },
  },
});
