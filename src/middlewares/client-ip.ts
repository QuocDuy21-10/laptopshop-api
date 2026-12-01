import type { RequestHandler } from "express";
import { isIP } from "node:net";
import { createHash, timingSafeEqual } from "node:crypto";

const digest = (value: string) => createHash("sha256").update(value).digest();

// The web proxy (Vercel) forwards the real client IP with a shared secret; Vercel egress IPs
// rotate, so trust proxy alone would key rate limits on the proxy. Without the secret, req.ip
// keeps coming from trust proxy, and a direct caller cannot spoof x-client-ip.
export const trustedClientIp = (secret?: string): RequestHandler => {
  const expected = secret ? digest(secret) : null;
  return (req, _res, next) => {
    const provided = req.headers["x-proxy-secret"];
    // never let the secret reach the request logger
    delete req.headers["x-proxy-secret"];
    const clientIp = req.headers["x-client-ip"];
    if (
      expected &&
      typeof provided === "string" &&
      typeof clientIp === "string" &&
      isIP(clientIp) &&
      timingSafeEqual(digest(provided), expected)
    ) {
      Object.defineProperty(req, "ip", { value: clientIp, configurable: true });
    }
    next();
  };
};
