import { createStart, createCsrfMiddleware, createMiddleware } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";

import { renderErrorPage } from "./lib/error-page";
import { getSecurityHeaders } from "./backend/middleware";

const securityHeadersMiddleware = createMiddleware().server(async ({ next }) => {
  const result = await next();
  const headers = getSecurityHeaders();
  for (const [name, value] of Object.entries(headers)) {
    // CSP/HSTS are production-only: Vite's dev client relies on inline
    // scripts + a websocket connection that a strict CSP would block.
    if (
      (name === "Content-Security-Policy" || name === "Strict-Transport-Security") &&
      process.env["NODE_ENV"] !== "production"
    ) {
      continue;
    }
    setResponseHeader(name as never, value);
  }
  return result;
});

const errorMiddleware = createMiddleware().server(async ({ next }) => {
  try {
    return await next();
  } catch (error) {
    if (error != null && typeof error === "object" && "statusCode" in error) {
      throw error;
    }
    console.error(error);
    return new Response(renderErrorPage(), {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }
});

// Start installs this automatically when src/start.ts is absent; defining the
// file opts out, so re-add it explicitly to keep server functions AND our
// hand-written /api/* server routes (handlerType "router") protected from
// cross-site requests — mutating admin/checkout/review endpoints included.
// Restricted to non-GET/HEAD: a plain page navigation or SSR render has no
// Origin/Referer to check against and would otherwise be blocked outright.
// The Stripe webhook is intentionally excluded: it's a legitimate cross-site
// POST from Stripe's servers, authenticated instead via signature
// verification (see api/webhooks.stripe.ts).
const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) =>
    (ctx.handlerType === "serverFn" || ctx.handlerType === "router") &&
    ctx.request.method !== "GET" &&
    ctx.request.method !== "HEAD" &&
    !ctx.pathname.startsWith("/api/webhooks/"),
});

export const startInstance = createStart(() => ({
  requestMiddleware: [errorMiddleware, csrfMiddleware, securityHeadersMiddleware],
}));
