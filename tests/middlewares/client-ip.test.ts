import express from "express";
import request from "supertest";

import { trustedClientIp } from "middlewares/client-ip";

const SECRET = "s".repeat(32);

const build = (secret?: string) => {
  const app = express();
  app.set("trust proxy", 1);
  app.use(trustedClientIp(secret));
  app.get("/ip", (req, res) => {
    res.json({ ip: req.ip, secretHeader: req.headers["x-proxy-secret"] ?? null });
  });
  return app;
};

const call = (app: express.Express, headers: Record<string, string>) =>
  request(app)
    .get("/ip")
    .set({ "X-Forwarded-For": "10.0.0.9", ...headers });

describe("trustedClientIp", () => {
  it("uses x-client-ip when the proxy secret matches", async () => {
    const res = await call(build(SECRET), {
      "X-Client-Ip": "203.0.113.7",
      "X-Proxy-Secret": SECRET,
    });
    expect(res.body).toEqual({ ip: "203.0.113.7", secretHeader: null });
  });

  it("accepts an IPv6 client address", async () => {
    const res = await call(build(SECRET), {
      "X-Client-Ip": "2001:db8::1",
      "X-Proxy-Secret": SECRET,
    });
    expect(res.body.ip).toBe("2001:db8::1");
  });

  it("ignores x-client-ip with a wrong secret and drops the secret header", async () => {
    const res = await call(build(SECRET), {
      "X-Client-Ip": "203.0.113.7",
      "X-Proxy-Secret": "x".repeat(32),
    });
    expect(res.body).toEqual({ ip: "10.0.0.9", secretHeader: null });
  });

  it("ignores x-client-ip without a secret header", async () => {
    const res = await call(build(SECRET), { "X-Client-Ip": "203.0.113.7" });
    expect(res.body.ip).toBe("10.0.0.9");
  });

  it("ignores an x-client-ip that is not an IP address", async () => {
    const res = await call(build(SECRET), {
      "X-Client-Ip": "evil, 1.2.3.4",
      "X-Proxy-Secret": SECRET,
    });
    expect(res.body.ip).toBe("10.0.0.9");
  });

  it("trusts nothing when no secret is configured", async () => {
    const res = await call(build(), { "X-Client-Ip": "203.0.113.7", "X-Proxy-Secret": SECRET });
    expect(res.body).toEqual({ ip: "10.0.0.9", secretHeader: null });
  });
});
