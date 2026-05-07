# 🔒 Backend — Architecture Reference

> The implementation source of this backend is **private and not tracked in this repository**.
>
> This file documents the **architecture, layer responsibilities, and route catalogue** for reference.

---

## Runtime

| | |
|---|---|
| **Framework** | [Hono.js](https://hono.dev) v4.x |
| **Runtime** | Cloudflare Workers (V8 isolates) |
| **Language** | TypeScript 5.x |
| **Database** | Supabase · PostgreSQL 15 + Row-Level Security |
| **Latency** | < 50ms p99 (global edge, 300+ PoPs) |

---

## Folder Structure

```
src/
├── index.ts                    ← App entry — Hono instance, global middleware, route mounting
│
├── routes/                     ← Thin HTTP handlers — validate input → call service → return response
│   ├── auth.ts                 ← POST /auth/login, POST /auth/refresh
│   ├── products.ts             ← GET /products, GET /products/:slug, POST, PUT
│   ├── categories.ts           ← GET /categories, POST, PUT, DELETE
│   ├── orders.ts               ← GET /orders, POST, PATCH /orders/:id/status
│   ├── banners.ts              ← GET /banners, POST, PUT, DELETE
│   ├── testimonials.ts         ← GET /testimonials, POST, PUT, DELETE
│   ├── hero.ts                 ← GET /hero/all, PUT /hero/:id
│   ├── config.ts               ← GET /config, PUT /config (batch)
│   ├── consumer.ts             ← GET /consumer/init (aggregated CMS payload)
│   ├── process-steps.ts        ← GET /process-steps/:sectionId, POST, PUT, DELETE
│   ├── sections.ts             ← GET /sections, PUT /sections/:key
│   ├── settings.ts             ← GET /settings/whatsapp, PUT
│   └── upload.ts               ← POST /upload (image → R2 / Supabase Storage)
│
├── application/
│   └── services/               ← Business logic — no HTTP, no DB calls
│       └── product.service.ts  ← Product-related orchestration
│
├── domain/
│   └── errors/
│       └── index.ts            ← Typed domain error classes (NotFoundError, ConflictError, etc.)
│
├── infrastructure/
│   └── database/
│       └── repositories/       ← All Supabase queries live here — nothing else touches the DB
│           ├── product.repository.ts
│           └── category.repository.ts
│
├── middleware/                 ← Hono middleware — applied globally or per-route-group
│   ├── auth.ts                 ← JWT verification, role extraction
│   ├── rateLimit.ts            ← Per-IP + per-route rate limiting
│   ├── kvCache.ts              ← Cloudflare KV response caching
│   ├── idempotency.ts          ← Idempotency key enforcement (mutations)
│   ├── securityHeaders.ts      ← CSP, X-Frame-Options, HSTS, etc.
│   └── structuredLogger.ts     ← Structured request/response logging
│
└── lib/
    └── supabase.ts             ← Supabase client initialisation (env-scoped)
```

---

## Layer Responsibilities

```
HTTP Request
     │
     ▼
┌─────────────────────────────────────┐
│  middleware/                        │  Auth · Rate limit · Cache · Security headers
└─────────────────────────────────────┘
     │
     ▼
┌─────────────────────────────────────┐
│  routes/                            │  Parse + validate (Zod) → call service → return JSON
└─────────────────────────────────────┘
     │
     ▼
┌─────────────────────────────────────┐
│  application/services/              │  Business rules · Orchestration · Domain events
└─────────────────────────────────────┘
     │
     ▼
┌─────────────────────────────────────┐
│  infrastructure/database/           │  Supabase queries — the ONLY layer that touches the DB
│  repositories/                      │
└─────────────────────────────────────┘
     │
     ▼
┌─────────────────────────────────────┐
│  Supabase (PostgreSQL + RLS)        │  Final security gate — policies enforced at DB level
└─────────────────────────────────────┘
```

---

## Security Architecture

| Layer | Control |
|-------|---------|
| **Edge** | Cloudflare WAF + DDoS protection |
| **Middleware** | JWT verification · rate limiting · security headers |
| **Routes** | Zod input validation on every endpoint |
| **Database** | Row-Level Security — unauthorized reads are impossible at the DB level |
| **Secrets** | All credentials in Cloudflare Worker secrets — never in code or env files |

---

## API Surface

See [API Reference in the root README](../../README.md#-api-reference) for the full endpoint catalogue.
