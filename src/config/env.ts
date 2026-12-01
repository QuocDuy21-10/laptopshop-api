import "dotenv/config";
import { z } from "zod";

const emptyToUndefined = (v: unknown) => (v === "" ? undefined : v);

const schema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().int().positive().default(8080),
    DATABASE_URL: z.string().min(1),
    JWT_SECRET: z.string().min(16),
    JWT_ACCESS_TTL: z.string().default("15m"),
    REFRESH_TTL_DAYS: z.coerce.number().int().positive().default(7),
    COOKIE_DOMAIN: z.preprocess(emptyToUndefined, z.string().optional()),
    API_PROXY_SECRET: z.preprocess(emptyToUndefined, z.string().min(32).optional()),
    REDIS_URL: z.string().min(1).default("redis://localhost:6379"),
    PRICE_ALERT_INTERVAL_MS: z.coerce.number().int().min(1_000).max(3_600_000).default(300_000),
    PRICE_ALERT_PRODUCT_BATCH_SIZE: z.coerce.number().int().min(1).max(500).default(100),
    PRICE_ALERT_ITEM_BATCH_SIZE: z.coerce.number().int().min(1).max(5_000).default(500),
    PRICE_ALERT_LOCK_TTL_MS: z.coerce.number().int().min(10_000).max(900_000).default(240_000),
    NOTIFICATION_OUTBOX_ENABLED: z
      .enum(["true", "false"])
      .default("false")
      .transform((v) => v === "true"),
    NOTIFICATION_WORKER_ENABLED: z
      .enum(["true", "false"])
      .default("false")
      .transform((v) => v === "true"),
    NOTIFICATION_QUEUE_PREFIX: z.string().min(1).default("laptopshop"),
    OUTBOX_BATCH_SIZE: z.coerce.number().int().min(1).max(500).default(100),
    OUTBOX_LEASE_MS: z.coerce.number().int().min(10_000).max(900_000).default(60_000),
    DELIVERY_MAX_ATTEMPTS: z.coerce.number().int().min(1).max(10).default(5),
    FLASH_SALE_PRICE_ALERT_ENABLED: z
      .enum(["true", "false"])
      .default("false")
      .transform((v) => v === "true"),
    PRICE_RESOLVER_SHADOW_MODE: z
      .enum(["true", "false"])
      .default("false")
      .transform((v) => v === "true"),
    CATALOG_PROMOTION_PRICING_ENABLED: z
      .enum(["true", "false"])
      .default("false")
      .transform((v) => v === "true"),
    WEB_PUSH_ENABLED: z
      .enum(["true", "false"])
      .default("false")
      .transform((v) => v === "true"),
    VAPID_SUBJECT: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
    VAPID_PUBLIC_KEY: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
    VAPID_PRIVATE_KEY: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
    EMAIL_ENABLED: z
      .enum(["true", "false"])
      .default("false")
      .transform((v) => v === "true"),
    EMAIL_PROVIDER: z.enum(["smtp", "http"]).default("smtp"),
    EMAIL_FROM: z.string().min(1).default("LaptopShop <no-reply@laptopshop.test>"),
    SMTP_HOST: z.string().min(1).default("localhost"),
    SMTP_PORT: z.coerce.number().int().positive().default(1025),
    SMTP_SECURE: z
      .enum(["true", "false"])
      .default("false")
      .transform((v) => v === "true"),
    SMTP_USER: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
    SMTP_PASSWORD: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
    RESEND_API_KEY: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
    EMAIL_OTP_ENCRYPTION_KEY: z.preprocess(emptyToUndefined, z.string().length(64).optional()),
    EMAIL_OTP_KEY_VERSION: z.string().min(1).default("v1"),
    CORS_ORIGINS: z
      .string()
      .default("http://localhost:3000")
      .transform((s) =>
        s
          .split(",")
          .map((o) => o.trim())
          .filter(Boolean),
      ),
    STOREFRONT_ORIGIN: z.string().url().default("http://localhost:3000"),
    // public store contact details served by GET /store-info; unset values are hidden by the storefront
    STORE_HOTLINE: z.preprocess(emptyToUndefined, z.string().max(50).optional()),
    STORE_SUPPORT_EMAIL: z.preprocess(emptyToUndefined, z.string().email().max(255).optional()),
    STORE_SUPPORT_HOURS: z.preprocess(emptyToUndefined, z.string().max(100).optional()),
    // IANA time zone used to show dates in customer-facing emails (e.g. price validity)
    STORE_TIME_ZONE: z.preprocess(
      emptyToUndefined,
      z
        .string()
        .default("Asia/Ho_Chi_Minh")
        .refine((zone) => {
          try {
            new Intl.DateTimeFormat("en-US", { timeZone: zone });
            return true;
          } catch {
            return false;
          }
        }, "STORE_TIME_ZONE must be a valid IANA time zone"),
    ),
    STORE_VAT_INVOICE: z
      .enum(["true", "false"])
      .default("false")
      .transform((v) => v === "true"),
    ADMIN_PASSWORD: z.preprocess(emptyToUndefined, z.string().optional()),
    DEMO_SEED_ALLOW_REMOTE: z
      .enum(["true", "false"])
      .default("false")
      .transform((v) => v === "true"),
    DEMO_USER_PASSWORD: z.preprocess(emptyToUndefined, z.string().min(8).default("Demo@123456")),
    SENTRY_DSN: z.preprocess(emptyToUndefined, z.string().url().optional()),
    ENABLE_DOCS: z
      .enum(["true", "false"])
      .default("false")
      .transform((v) => v === "true"),
    BANK_TRANSFER_ENABLED: z
      .enum(["true", "false"])
      .default("false")
      .transform((v) => v === "true"),
    PAYMENT_PROVIDER: z.enum(["fake", "sepay"]).default("fake"),
    SEPAY_MODE: z.enum(["test", "live"]).default("test"),
    PAYMENT_TTL_MINUTES: z.coerce.number().int().positive().default(15),
    PAYMENT_GRACE_SECONDS: z.coerce.number().int().nonnegative().default(120),
    PAYMENT_EVENT_ENCRYPTION_KEY: z.preprocess(
      emptyToUndefined,
      z
        .string()
        .regex(/^[0-9a-fA-F]{64}$/)
        .optional(),
    ),
    PAYMENT_EVENT_KEY_ID: z.preprocess(emptyToUndefined, z.string().min(1).max(32).optional()),
    PAYMENT_RECONCILIATION_INTERVAL_MS: z.coerce
      .number()
      .int()
      .min(60_000)
      .max(180_000)
      .default(120_000),
    PAYMENT_RECONCILIATION_SETTLEMENT_SECONDS: z.coerce
      .number()
      .int()
      .min(0)
      .max(3_600)
      .default(300),
    PAYMENT_MAX_AUTO_HOLD_MINUTES: z.coerce.number().int().min(30).max(1_440).default(60),
    SEPAY_API_TIMEOUT_MS: z.coerce.number().int().min(1_000).max(30_000).default(10_000),
    PAYMENT_RECONCILIATION_LEASE_MS: z.coerce
      .number()
      .int()
      .min(1_000)
      .max(300_000)
      .default(60_000),
    SEPAY_WEBHOOK_SECRET: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
    SEPAY_API_TOKEN: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
    SEPAY_BANK_CODE: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
    SEPAY_ACCOUNT_NUMBER: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
    SEPAY_ACCOUNT_NAME: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
    ADVISOR_AI_ENABLED: z
      .enum(["true", "false"])
      .default("false")
      .transform((v) => v === "true"),
    GROQ_API_KEY: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
    GROQ_MODEL: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
    GROQ_STRUCTURED_OUTPUT_MODE: z
      .enum(["strict", "best_effort", "json_object"])
      .default("json_object"),
    ADVISOR_AI_TIMEOUT_MS: z.coerce.number().int().min(1_000).max(30_000).default(10_000),
    ADVISOR_AI_MAX_OUTPUT_TOKENS: z.coerce.number().int().min(100).max(4_000).default(3_000),
    ADVISOR_GUEST_DAILY_LIMIT: z.coerce.number().int().positive().default(5),
    ADVISOR_USER_DAILY_LIMIT: z.coerce.number().int().positive().default(10),
    ADVISOR_GLOBAL_DAILY_LIMIT: z.coerce.number().int().positive().default(30),
    ADVISOR_CANDIDATE_BATCH_SIZE: z.coerce.number().int().min(25).max(1000).default(200),
    ADVISOR_AI_CONCURRENCY_LIMIT: z.coerce.number().int().min(1).max(20).default(2),
    ADVISOR_AI_CONCURRENCY_LEASE_MS: z.coerce.number().int().min(1_000).max(60_000).default(15_000),
    REVIEW_IMAGES_ENABLED: z
      .enum(["true", "false"])
      .default("false")
      .transform((v) => v === "true"),
    REVIEW_IMAGE_S3_ENDPOINT: z.preprocess(emptyToUndefined, z.string().url().optional()),
    REVIEW_IMAGE_S3_REGION: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
    REVIEW_IMAGE_S3_BUCKET: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
    REVIEW_IMAGE_S3_ACCESS_KEY_ID: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
    REVIEW_IMAGE_S3_SECRET_ACCESS_KEY: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
    REVIEW_IMAGE_S3_FORCE_PATH_STYLE: z
      .enum(["true", "false"])
      .default("false")
      .transform((v) => v === "true"),
    REVIEW_IMAGE_URL_TTL_SECONDS: z.coerce.number().int().min(60).max(3600).default(900),
    REVIEW_IMAGE_SYNC_LEASE_MS: z.coerce.number().int().min(1_000).max(900_000).default(120_000),
    REVIEW_IMAGE_SYNC_RETRY_TTL_MS: z.coerce
      .number()
      .int()
      .min(60_000)
      .max(86_400_000)
      .default(3_600_000),
    REVIEW_IMAGE_IDEMPOTENCY_RETENTION_MS: z.coerce
      .number()
      .int()
      .min(3_600_000)
      .max(604_800_000)
      .default(86_400_000),
    AFTER_SALES_IMAGES_ENABLED: z
      .enum(["true", "false"])
      .default("false")
      .transform((v) => v === "true"),
    AFTER_SALES_IMAGE_S3_ENDPOINT: z.preprocess(emptyToUndefined, z.string().url().optional()),
    AFTER_SALES_IMAGE_S3_REGION: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
    AFTER_SALES_IMAGE_S3_BUCKET: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
    AFTER_SALES_IMAGE_S3_ACCESS_KEY_ID: z.preprocess(
      emptyToUndefined,
      z.string().min(1).optional(),
    ),
    AFTER_SALES_IMAGE_S3_SECRET_ACCESS_KEY: z.preprocess(
      emptyToUndefined,
      z.string().min(1).optional(),
    ),
    AFTER_SALES_IMAGE_S3_FORCE_PATH_STYLE: z
      .enum(["true", "false"])
      .default("false")
      .transform((v) => v === "true"),
    AFTER_SALES_IMAGE_URL_TTL_SECONDS: z.coerce.number().int().min(60).max(3600).default(900),
    AFTER_SALES_ATTACHMENT_PENDING_TTL_MS: z.coerce.number().int().min(60_000).default(3_600_000),
    AFTER_SALES_ATTACHMENT_CLEANUP_BATCH_SIZE: z.coerce.number().int().min(1).max(500).default(100),
    AFTER_SALES_WORKER_ENABLED: z
      .enum(["true", "false"])
      .default("false")
      .transform((v) => v === "true"),
    AFTER_SALES_QUEUE_PREFIX: z.string().default("bull"),
    MEDIA_IMAGES_ENABLED: z
      .enum(["true", "false"])
      .default("false")
      .transform((v) => v === "true"),
    MEDIA_S3_ENDPOINT: z.preprocess(emptyToUndefined, z.string().url().optional()),
    MEDIA_S3_REGION: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
    MEDIA_S3_BUCKET: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
    MEDIA_S3_ACCESS_KEY_ID: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
    MEDIA_S3_SECRET_ACCESS_KEY: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
    MEDIA_S3_FORCE_PATH_STYLE: z
      .enum(["true", "false"])
      .default("false")
      .transform((v) => v === "true"),
    GIT_SHA: z.preprocess(emptyToUndefined, z.string().optional()),
  })
  .superRefine((e, ctx) => {
    if (e.WEB_PUSH_ENABLED) {
      for (const key of ["VAPID_SUBJECT", "VAPID_PUBLIC_KEY", "VAPID_PRIVATE_KEY"] as const) {
        if (!e[key]) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: [key],
            message: key + " is required when WEB_PUSH_ENABLED=true",
          });
        }
      }
    }
    if (Boolean(e.SMTP_USER) !== Boolean(e.SMTP_PASSWORD)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["SMTP_USER"],
        message: "SMTP_USER and SMTP_PASSWORD must be configured together",
      });
    }
    if (e.EMAIL_ENABLED) {
      if (!e.EMAIL_OTP_ENCRYPTION_KEY) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["EMAIL_OTP_ENCRYPTION_KEY"],
          message: "EMAIL_OTP_ENCRYPTION_KEY is required when EMAIL_ENABLED=true",
        });
      }
      if (e.EMAIL_PROVIDER === "http" && !e.RESEND_API_KEY) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["RESEND_API_KEY"],
          message: "RESEND_API_KEY is required when EMAIL_PROVIDER=http",
        });
      }
    }
    if (e.NODE_ENV === "production" && (e.ADMIN_PASSWORD?.length ?? 0) < 12) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["ADMIN_PASSWORD"],
        message: "ADMIN_PASSWORD (min 12 chars) is required in production",
      });
    }
    if (e.NODE_ENV === "production" && e.BANK_TRANSFER_ENABLED && e.PAYMENT_PROVIDER !== "sepay") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["PAYMENT_PROVIDER"],
        message: "PAYMENT_PROVIDER=sepay is required in production",
      });
    }
    if (e.NODE_ENV === "production" && e.BANK_TRANSFER_ENABLED && e.SEPAY_MODE !== "live") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["SEPAY_MODE"],
        message: "SEPAY_MODE=live is required in production",
      });
    }
    if (e.PAYMENT_RECONCILIATION_LEASE_MS <= e.SEPAY_API_TIMEOUT_MS) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["PAYMENT_RECONCILIATION_LEASE_MS"],
        message: "PAYMENT_RECONCILIATION_LEASE_MS must be greater than SEPAY_API_TIMEOUT_MS",
      });
    }
    if (e.BANK_TRANSFER_ENABLED || e.PAYMENT_PROVIDER === "sepay") {
      for (const key of [
        "PAYMENT_EVENT_ENCRYPTION_KEY",
        "PAYMENT_EVENT_KEY_ID",
        "SEPAY_WEBHOOK_SECRET",
        "SEPAY_API_TOKEN",
        "SEPAY_BANK_CODE",
        "SEPAY_ACCOUNT_NUMBER",
        "SEPAY_ACCOUNT_NAME",
      ] as const) {
        if (!e[key])
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: [key],
            message: `${key} is required when BANK_TRANSFER_ENABLED=true`,
          });
      }
    }
    if (e.ADVISOR_AI_ENABLED) {
      if (!e.GROQ_API_KEY)
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["GROQ_API_KEY"],
          message: "GROQ_API_KEY is required when ADVISOR_AI_ENABLED=true",
        });
      if (!e.GROQ_MODEL)
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["GROQ_MODEL"],
          message: "GROQ_MODEL is required when ADVISOR_AI_ENABLED=true",
        });
      else if (/prompt-guard/i.test(e.GROQ_MODEL))
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["GROQ_MODEL"],
          message: "GROQ_MODEL must be a chat model, not a prompt-guard classifier",
        });
    }
    if (e.ADVISOR_AI_CONCURRENCY_LEASE_MS < e.ADVISOR_AI_TIMEOUT_MS + 2_000) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["ADVISOR_AI_CONCURRENCY_LEASE_MS"],
        message: "ADVISOR_AI_CONCURRENCY_LEASE_MS must exceed timeout by 2000ms",
      });
    }
    if (e.REVIEW_IMAGES_ENABLED) {
      if (!e.REVIEW_IMAGE_S3_REGION)
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["REVIEW_IMAGE_S3_REGION"],
          message: "REVIEW_IMAGE_S3_REGION is required when REVIEW_IMAGES_ENABLED=true",
        });
      if (!e.REVIEW_IMAGE_S3_BUCKET)
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["REVIEW_IMAGE_S3_BUCKET"],
          message: "REVIEW_IMAGE_S3_BUCKET is required when REVIEW_IMAGES_ENABLED=true",
        });
    }
    if (Boolean(e.REVIEW_IMAGE_S3_ACCESS_KEY_ID) !== Boolean(e.REVIEW_IMAGE_S3_SECRET_ACCESS_KEY)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["REVIEW_IMAGE_S3_ACCESS_KEY_ID"],
        message: "Review image S3 access key and secret must be configured together",
      });
    }
    if (e.REVIEW_IMAGE_IDEMPOTENCY_RETENTION_MS < e.REVIEW_IMAGE_SYNC_RETRY_TTL_MS) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["REVIEW_IMAGE_IDEMPOTENCY_RETENTION_MS"],
        message: "Review image idempotency retention must cover the retry TTL",
      });
    }
    if (e.AFTER_SALES_IMAGES_ENABLED) {
      if (!e.AFTER_SALES_IMAGE_S3_REGION)
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["AFTER_SALES_IMAGE_S3_REGION"],
          message: "AFTER_SALES_IMAGE_S3_REGION is required when AFTER_SALES_IMAGES_ENABLED=true",
        });
      if (!e.AFTER_SALES_IMAGE_S3_BUCKET)
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["AFTER_SALES_IMAGE_S3_BUCKET"],
          message: "AFTER_SALES_IMAGE_S3_BUCKET is required when AFTER_SALES_IMAGES_ENABLED=true",
        });
    }
    if (
      Boolean(e.AFTER_SALES_IMAGE_S3_ACCESS_KEY_ID) !==
      Boolean(e.AFTER_SALES_IMAGE_S3_SECRET_ACCESS_KEY)
    )
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["AFTER_SALES_IMAGE_S3_ACCESS_KEY_ID"],
        message: "After-sales image S3 access key and secret must be configured together",
      });
    if (e.MEDIA_IMAGES_ENABLED) {
      if (!e.MEDIA_S3_REGION)
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["MEDIA_S3_REGION"],
          message: "MEDIA_S3_REGION is required when MEDIA_IMAGES_ENABLED=true",
        });
      if (!e.MEDIA_S3_BUCKET)
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["MEDIA_S3_BUCKET"],
          message: "MEDIA_S3_BUCKET is required when MEDIA_IMAGES_ENABLED=true",
        });
    }
    if (Boolean(e.MEDIA_S3_ACCESS_KEY_ID) !== Boolean(e.MEDIA_S3_SECRET_ACCESS_KEY))
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["MEDIA_S3_ACCESS_KEY_ID"],
        message: "Media image S3 access key and secret must be configured together",
      });
  })
  .transform((e) => ({ ...e, ADMIN_PASSWORD: e.ADMIN_PASSWORD ?? "123456" }));

export type Env = z.infer<typeof schema>;

export const parseEnv = (source: NodeJS.ProcessEnv): Env => {
  const result = schema.safeParse(source);
  if (!result.success) {
    const details = result.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
    throw new Error(`Invalid environment: ${details}`);
  }
  return result.data;
};

export const env = parseEnv(process.env);
