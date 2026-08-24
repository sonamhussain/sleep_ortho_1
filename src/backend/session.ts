import { setCookie, getCookie, deleteCookie } from "@tanstack/react-start/server";
import { generateToken, verifyToken, type JWTPayload } from "./auth";

// __Host- prefix would be ideal but requires Secure (HTTPS) even in dev;
// falls back to a plain name locally, matches Secure flag to NODE_ENV below.
const SESSION_COOKIE = "sleeportho_session";
const SEVEN_DAYS = 60 * 60 * 24 * 7;

function isProd() {
  return process.env["NODE_ENV"] === "production";
}

/** Issue a session cookie (httpOnly — never store this in localStorage). */
export function setSessionCookie(payload: Omit<JWTPayload, "iat" | "exp">) {
  const token = generateToken(payload);
  setCookie(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: isProd(),
    sameSite: "lax",
    path: "/",
    maxAge: SEVEN_DAYS,
  });
}

export function clearSessionCookie() {
  deleteCookie(SESSION_COOKIE, { path: "/" });
}

/** Read + verify the session cookie for the current request. Never throws. */
export function readSession(): JWTPayload | null {
  const token = getCookie(SESSION_COOKIE);
  if (!token) return null;
  return verifyToken(token);
}
