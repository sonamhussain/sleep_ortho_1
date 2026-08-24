import Stripe from "stripe";
import prisma from "./db";
import { logAuditAction } from "./audit";

let stripeClient: Stripe | null = null;

function getStripeClient(): Stripe {
  const key = process.env["STRIPE_SECRET_KEY"];
  if (!key) {
    throw new Error(
      "Payment gateway not configured: STRIPE_SECRET_KEY is missing. Set it in .env (see .env.example)."
    );
  }
  if (!stripeClient) {
    // No pinned apiVersion: let the SDK use the version bundled with this
    // package version (22.x) rather than guessing a literal that may not
    // exist. Pin explicitly once this integration goes to production.
    stripeClient = new Stripe(key);
  }
  return stripeClient;
}

export function isPaymentGatewayEnabled(): boolean {
  return process.env["ENABLE_PAYMENT_GATEWAY"] === "true" && !!process.env["STRIPE_SECRET_KEY"];
}

/**
 * Create a Stripe PaymentIntent for an order and return the client secret
 * the frontend needs to confirm payment with Stripe.js. Never returns a
 * secret key — only the publishable-safe client_secret.
 */
export async function createPaymentIntent(orderId: string, amountInPaise: number, currency = "inr") {
  const stripe = getStripeClient();
  const intent = await stripe.paymentIntents.create({
    amount: amountInPaise,
    currency,
    metadata: { orderId },
    automatic_payment_methods: { enabled: true },
  });
  return { clientSecret: intent.client_secret, paymentIntentId: intent.id };
}

/**
 * Server-side verification of a PaymentIntent's status directly against
 * Stripe's API. CRITICAL: never trust a client-supplied "success" flag —
 * always re-fetch the authoritative status from Stripe.
 */
export async function retrievePaymentIntentStatus(paymentIntentId: string) {
  const stripe = getStripeClient();
  const intent = await stripe.paymentIntents.retrieve(paymentIntentId);
  return { status: intent.status, amount: intent.amount, metadata: intent.metadata };
}

/** Verify + parse a Stripe webhook payload. Throws if the signature is invalid. */
export function constructWebhookEvent(rawBody: string, signature: string): Stripe.Event {
  const secret = process.env["STRIPE_WEBHOOK_SECRET"];
  if (!secret) throw new Error("STRIPE_WEBHOOK_SECRET not configured");
  const stripe = getStripeClient();
  return stripe.webhooks.constructEvent(rawBody, signature, secret);
}

/**
 * Mark an order paid. Idempotent — safe to call multiple times for the
 * same transactionId (e.g. once from the client confirm step, again from
 * the webhook).
 */
export async function processPaymentSuccess(
  orderId: string,
  transactionId: string,
  paymentMethod: string
) {
  const existingOrder = await prisma.order.findUnique({ where: { id: orderId } });
  if (!existingOrder) throw new Error(`Order ${orderId} not found`);

  if (existingOrder.paymentStatus === "COMPLETED") {
    return existingOrder;
  }

  const updatedOrder = await prisma.order.update({
    where: { id: orderId },
    data: {
      paymentStatus: "COMPLETED",
      transactionId,
      paymentMethod,
      orderStatus: "CONFIRMED",
    },
  });

  await logAuditAction({
    action: "PAYMENT_CONFIRMED",
    entityType: "Order",
    entityId: orderId,
    adminEmail: "system",
    adminRole: "STAFF",
    newValues: { paymentStatus: "COMPLETED", transactionId },
  });

  return updatedOrder;
}

export async function processPaymentFailure(orderId: string, reason: string) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new Error(`Order ${orderId} not found`);

  if (order.paymentStatus === "PENDING") {
    await prisma.order.update({
      where: { id: orderId },
      data: { paymentStatus: "FAILED", orderStatus: "CANCELLED", notes: reason },
    });

    await logAuditAction({
      action: "PAYMENT_FAILED",
      entityType: "Order",
      entityId: orderId,
      adminEmail: "system",
      adminRole: "STAFF",
      newValues: { paymentStatus: "FAILED", reason },
    });
  }
}
