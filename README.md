<div align="center">

<img src="apps/consumer/public/App_Logo/app_icon.png" alt="Rangaa Roots" width="120" height="120" style="border-radius: 50%; margin-bottom: 16px;" />

# 🌾 Rangaa Roots

### *Tradition you can taste. Purity you can trust.*

**A production-grade, edge-deployed e-commerce monorepo for authentic organic products from Tamil Nadu's Cauvery delta — built with a fully dynamic CMS, sub-50ms API, and end-to-end TypeScript.**

<br/>

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Hono](https://img.shields.io/badge/Hono-4.x-E36002?style=for-the-badge&logo=hono&logoColor=white)](https://hono.dev)
[![Cloudflare](https://img.shields.io/badge/Cloudflare_Workers-Edge-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://workers.cloudflare.com)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com)
[![Turborepo](https://img.shields.io/badge/Turborepo-Monorepo-EF4444?style=for-the-badge&logo=turborepo&logoColor=white)](https://turbo.build)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.x-06B6D4?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com)

<br/>

</div>

---

## 📖 Table of Contents

- [Overview](#-overview)
- [What Makes It Special](#-what-makes-it-special)
- [Architecture](#-architecture)
- [Tech Stack](#-tech-stack)
- [Features](#-features)
- [Quick Start](#-quick-start)
- [API Reference](#-api-reference)
- [Database Schema](#-database-schema)
- [Admin CMS](#-admin-cms)
- [Deployment](#-deployment)
- [Environment Variables](#-environment-variables)
- [Project Principles](#-project-principles)
- [License](#-license)

---

## ✨ Overview

**Rangaa Roots** is a full-stack, production-grade e-commerce platform built to sell authentic organic products sourced from Tamil Nadu's fertile Cauvery delta region — rice, millets, cold-pressed oils, A2 ghee, natural sweeteners, and heritage foods.

The platform is architected as a **Turborepo monorepo** with three applications:

| App | Role | Runtime |
|-----|------|---------|
| `apps/consumer` | Public storefront with SSR, ISR & i18n | Next.js 16, Vercel Edge |
| `apps/admin` | Full-featured CMS dashboard | Next.js 16, Vercel |
| `apps/backend` | REST API with Clean Architecture | Hono.js, Cloudflare Workers |

Every piece of consumer-facing content — brand name, hero text, product listings, testimonials, WhatsApp config, process steps, page sections — is **100% database-driven and live-editable** from the admin panel. Zero hardcoded copy. Changes propagate to the consumer app within **5 seconds** via ISR.

---

## 🚀 What Makes It Special

### ⚡ Sub-50ms Global API
The backend runs on **Cloudflare Workers** — a V8-isolate edge runtime deployed across 300+ global PoPs. No cold starts, no containers, no servers. Just instant responses at the network edge.

### 🎛 Zero-Hardcoded CMS
Every visible string on the consumer site is a database row. Swap the brand name, rewrite hero taglines, reorder process steps, toggle page sections — all from a single admin dashboard, reflecting live within seconds.

### 🔒 Defence-in-Depth Security
- **JWT** with access + refresh token rotation via HttpOnly cookies
- **Row-Level Security (RLS)** at the PostgreSQL layer — unauthorized reads are physically impossible
- **Zod** validation on every API input — shared schemas between frontend and backend
- **Optimistic locking** via `version` columns — no silent concurrent write conflicts
- **Soft deletes** — no data is ever permanently destroyed

### 🌐 Internationalisation Out-of-the-Box
Consumer storefront built with `next-intl` — add a new locale by dropping a JSON file.

### 🏗 Clean Architecture Backend
The Hono API is structured in strict layers: `routes → application → domain → infrastructure` — zero business logic in route handlers, zero database calls in controllers.

---

## 🏗 Architecture

### Monorepo Structure

```
rangaa-roots/
├── apps/
│   ├── consumer/               → Next.js 16  · Consumer storefront        :3000
│   │   └── src/
│   │       ├── app/            → Next.js App Router (routing only)
│   │       ├── components/     → UI components (layout, sections, ui)
│   │       ├── lib/            → API client, utilities
│   │       └── i18n/           → next-intl locale config
│   │
│   ├── admin/                  → Next.js 16  · Admin CMS dashboard        :3001
│   │   └── src/
│   │       ├── app/            → App Router pages
│   │       └── components/     → Dashboard components
│   │
│   └── backend/                → Hono.js    · Cloudflare Workers API      :8787
│       └── src/
│           ├── routes/         → Thin HTTP route handlers (13 route files)
│           ├── application/    → Use cases & business logic
│           ├── domain/         → Entities, interfaces, value objects
│           ├── infrastructure/ → Supabase repositories
│           ├── middleware/      → Auth, CORS, error handling
│           └── lib/            → Shared utilities
│
├── packages/
│   └── shared/                 → Types, Zod validators, constants (shared across all apps)
│
├── supabase/
│   └── migrations/             → PostgreSQL migrations (versioned, with RLS)
│
├── turbo.json                  → Turborepo pipeline config
└── package.json                → npm workspaces root
```

### Data Flow

```
┌──────────────────┐   PUT/POST    ┌───────────────────────┐   SQL + RLS   ┌───────────────────┐
│   Admin App      │ ────────────▶ │   Hono API             │ ────────────▶ │   Supabase         │
│   (Next.js 16)   │               │   (Cloudflare Workers) │               │   (PostgreSQL 15)  │
│   :3001          │               │   :8787 / edge          │               │   + Storage        │
└──────────────────┘               └───────────────────────┘               └───────────────────┘
                                             ▲                                        │
                                             │  GET /consumer/init                    │
                                             │  (ISR · revalidate: 5s)                │
                                    ┌────────┴──────────┐                             │
                                    │  Consumer App      │ ◀───────────────────────────┘
                                    │  (Next.js 16)      │    Row-Level Security
                                    │  :3000             │    enforces anon access
                                    └────────────────────┘
```

> **Single-request hydration** — The consumer storefront fetches all CMS configuration, hero sections, WhatsApp settings, and categories in a **single aggregated `/consumer/init` call** with ISR caching. Admin edits are live on the storefront within **5 seconds**.

---

## 🛠 Tech Stack

| Layer | Technology | Why |
|-------|------------|-----|
| **Consumer Frontend** | Next.js 16, React 19, Tailwind CSS 4, Framer Motion | SSR + ISR storefront with fluid animations |
| **Admin Frontend** | Next.js 16, React 19, Tailwind CSS 4, Recharts, react-hot-toast | Real-time CMS dashboard |
| **Internationalisation** | next-intl | Locale-aware routing, server-side translations |
| **Backend API** | Hono.js 4.x | Ultralight, edge-native HTTP framework |
| **Edge Runtime** | Cloudflare Workers + Wrangler | V8 isolates, 300+ PoPs, sub-50ms latency |
| **Database** | Supabase · PostgreSQL 15 | Managed Postgres with RLS + Storage |
| **Validation** | Zod | Single schema → frontend + backend — never duplicated |
| **Authentication** | Custom JWT (access + refresh) | HttpOnly cookies, rotation, RBAC |
| **Monorepo** | Turborepo + npm workspaces | Parallelised builds, shared deps, incremental caching |
| **Deployment** | Cloudflare Pages + Workers · Vercel | Global edge, instant rollbacks |
| **Type Safety** | TypeScript 5.x end-to-end | Shared types from `packages/shared` |

---

## 🎯 Features

### Consumer Storefront
- 🛍 **Product Catalogue** — paginated, filterable listings with SEO slugs
- 🏷 **Product Variants** — weight/size options with per-variant pricing
- 🎠 **Hero Sections** — CMS-controlled banners with animated CTAs
- 📖 **Farm Story** — dynamic process steps (editable from admin)
- ⭐ **Testimonials** — customer reviews with star ratings
- 📣 **Promotional Banners** — timed, CMS-driven
- 💬 **WhatsApp Integration** — click-to-chat with configurable CTA bar
- 🌍 **i18n** — locale-ready with `next-intl`
- ⚡ **ISR Caching** — 5-second revalidation for near-instant content updates

### Admin CMS Dashboard
- 📦 **Product Management** — CRUD with image upload (Supabase Storage / R2), badge system, feature lists
- 🗂 **Category Management** — icons, ordering, visibility toggles
- 📋 **Order Tracking** — full order lifecycle management
- 🖼 **Hero Editor** — edit text, images, CTAs, visibility per section
- 📝 **Page Sections Config** — Heritage, Trust, Community, Why Us — all editable
- 🪜 **Process Steps** — reorder, add, edit steps for Farm Story and Quality Promise
- ⚙️ **Site Settings** — brand identity, SEO meta, contact info, social links, footer, navigation
- 📱 **WhatsApp Config** — phone number, CTA text, community link
- 📊 **Analytics Overview** — dashboard with charts (Recharts)

### Backend API
- 🔐 **JWT Auth** — login, refresh token rotation, RBAC middleware
- 🧱 **Clean Architecture** — routes → application → domain → infrastructure
- 🔍 **Zod validation** on every route
- 🖼 **Image Upload** — Cloudflare R2 or Supabase Storage
- 📄 **13 route modules** — auth, products, categories, orders, banners, testimonials, hero, config, consumer, process-steps, sections, settings, upload

---

## ⚡ Quick Start

### Prerequisites

| Requirement | Version |
|-------------|---------|
| Node.js | ≥ 18.x |
| npm | ≥ 10.x |
| Supabase Project | [Create here](https://supabase.com/dashboard) |
| Cloudflare Account | [Sign up](https://dash.cloudflare.com/sign-up) (for Workers) |

### 1. Clone & Install

```bash
git clone https://github.com/SiddhuSaai/rangaa-roots.git
cd rangaa-roots
npm install
```

### 2. Configure Environment

```bash
# Backend — Cloudflare Worker secrets
cp apps/backend/.dev.vars.example apps/backend/.dev.vars
# Fill in: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_ANON_KEY, JWT_SECRET, CORS_ORIGIN

# Consumer app
cp apps/consumer/.env.example apps/consumer/.env.local
# Fill in: NEXT_PUBLIC_API_URL

# Admin app
cp apps/admin/.env.example apps/admin/.env.local
# Fill in: NEXT_PUBLIC_API_URL
```

### 3. Run Database Migrations

```bash
# Via Supabase CLI
supabase db push

# Or paste each file from supabase/migrations/ into the Supabase SQL Editor
```

### 4. Start Development

```bash
# All apps in parallel — recommended
npm run dev

# Or individually
npm run dev:consumer    # → http://localhost:3000
npm run dev:admin       # → http://localhost:3001
npm run dev:backend     # → http://localhost:8787
```

---

## 📡 API Reference

All endpoints are prefixed with `/api/v1/`. Protected routes require `Authorization: Bearer <token>` or a valid HttpOnly session cookie.

### 🔐 Authentication

| Method | Endpoint | Auth | Description |
|--------|----------|:----:|-------------|
| `POST` | `/auth/login` | — | Admin login — returns JWT access + refresh token pair |
| `POST` | `/auth/refresh` | — | Rotate refresh token, issue new access token |

### 🛍 Products & Catalog

| Method | Endpoint | Auth | Description |
|--------|----------|:----:|-------------|
| `GET` | `/categories` | — | List all active categories |
| `GET` | `/products` | — | Paginated, filterable product list |
| `GET` | `/products/:slug` | — | Product detail by UUID or SEO slug |
| `POST` | `/products` | 🔒 | Create product with variants |
| `PUT` | `/products/:id` | 🔒 | Update product |

### 🎛 CMS Content

| Method | Endpoint | Auth | Description |
|--------|----------|:----:|-------------|
| `GET` | `/consumer/init` | — | **Aggregated** — config + hero + WhatsApp + categories in one request |
| `GET` | `/config` | — | All site config key-value pairs (grouped) |
| `PUT` | `/config` | 🔒 | Batch update config values |
| `GET` | `/hero/all` | 🔒 | All hero sections, including inactive |
| `PUT` | `/hero/:id` | 🔒 | Update hero section |
| `GET` | `/process-steps/:sectionId` | — | Steps by section key |
| `POST` | `/process-steps` | 🔒 | Create process step |
| `PUT` | `/process-steps/:id` | 🔒 | Update process step |
| `GET` | `/sections` | — | All page section configs |
| `PUT` | `/sections/:key` | 🔒 | Update a page section |

### 📦 Other

| Method | Endpoint | Auth | Description |
|--------|----------|:----:|-------------|
| `GET` | `/banners` | — | Active promotional banners |
| `GET` | `/testimonials` | — | Customer testimonials |
| `GET` | `/orders` | 🔒 | List orders (admin) |
| `POST` | `/upload` | 🔒 | Upload image to R2/Supabase Storage |
| `GET` | `/settings/whatsapp` | — | WhatsApp integration config |

### Standard Response Shape

```typescript
// Success
{ success: true, data: T, meta?: { page: number, total: number, hasMore: boolean } }

// Error
{ success: false, error: { code: string, message: string, details?: any } }
```

---

## 🗄 Database Schema

### Tables

| Table | Purpose |
|-------|---------|
| `categories` | Product categories with icon, colour, ordering |
| `products` | Products with SEO slugs, badges, feature lists |
| `product_variants` | Price variants (weight / size options) per product |
| `orders` / `order_items` | Order lifecycle with status tracking |
| `testimonials` | Customer reviews with ratings |
| `banners` | Promotional banners with timing controls |
| `site_config` | Key-value CMS store — brand, SEO, contact, social, nav |
| `hero_sections` | Configurable hero banners with CTAs and images |
| `process_steps` | Ordered steps for Farm Story & Quality Promise sections |
| `page_sections` | Per-section config (Heritage, Trust, Community, Why Us) |
| `whatsapp_config` | WhatsApp phone, CTA text, community link |
| `admin_users` | Admin accounts with role-based access |

> All tables include: `id` (UUID), `created_at`, `updated_at`, `version` (optimistic locking), `is_deleted` (soft deletes).

### Migrations

```
supabase/migrations/
├── 00001_create_tables.sql           → Core schema (products, categories, orders)
├── 00002_triggers.sql                → Audit trail & updated_at triggers
├── 00003_rls_policies.sql            → Row-Level Security policies
├── 00004_storage_buckets.sql         → Image storage bucket config
├── 00005_seed_data.sql               → Initial seed data
└── 20260410000001_dynamic_cms.sql    → CMS tables + full seed
```

### Security Model

```sql
-- Example RLS policy — public can only read active, non-deleted products
CREATE POLICY "public_read_products"
  ON products FOR SELECT
  USING (is_active = true AND is_deleted = false);

-- Only authenticated service role can INSERT/UPDATE
CREATE POLICY "service_role_write"
  ON products FOR ALL
  USING (auth.role() = 'service_role');
```

---

## 🏢 Admin CMS

The admin dashboard provides full, real-time control over every consumer-facing surface:

| Screen | Route | Manages |
|--------|-------|---------|
| **Dashboard** | `/` | Analytics overview with charts |
| **Products** | `/products` | CRUD · image upload · variants · badges |
| **Categories** | `/categories` | Icons · ordering · visibility |
| **Orders** | `/orders` | Order status tracking |
| **Banners** | `/banners` | Promotional banners |
| **Testimonials** | `/testimonials` | Customer reviews |
| **Hero Editor** | `/cms/hero` | Text · images · CTAs · section visibility |
| **Page Sections** | `/cms/sections` | Heritage · Trust · Community · Why Us |
| **Process Steps** | `/cms/process-steps` | Farm Story + Quality Promise steps |
| **Site Settings** | `/settings` | Brand · SEO · contact · social · footer · nav |
| **WhatsApp** | `/settings/whatsapp` | Phone · CTA bar · community settings |

---

## 🌍 Deployment

### Backend → Cloudflare Workers

```bash
cd apps/backend

# Set production secrets
wrangler secret put SUPABASE_URL
wrangler secret put SUPABASE_SERVICE_ROLE_KEY
wrangler secret put SUPABASE_ANON_KEY
wrangler secret put CORS_ORIGIN
wrangler secret put JWT_SECRET

# Deploy to edge
npx wrangler deploy
# → Deployed to: https://rangaa-backend.<your-subdomain>.workers.dev
```

### Consumer & Admin → Vercel / Cloudflare Pages

**Vercel (recommended):**
```bash
# From monorepo root
vercel --cwd apps/consumer   # deploy consumer
vercel --cwd apps/admin      # deploy admin
```

**Cloudflare Pages:**
1. Connect repo → Cloudflare Pages
2. Set per-app build config:
   - **Consumer**: Build command `npm run build:consumer` · Output `apps/consumer/.next`
   - **Admin**: Build command `npm run build:admin` · Output `apps/admin/.next`
3. Add env var: `NEXT_PUBLIC_API_URL` → your Workers URL

---

## 📂 Environment Variables

### Backend (`apps/backend/.dev.vars`)

| Variable | Required | Description |
|----------|:--------:|-------------|
| `SUPABASE_URL` | ✅ | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ | Service role key — full DB access |
| `SUPABASE_ANON_KEY` | ✅ | Anonymous key — RLS-scoped reads |
| `JWT_SECRET` | ✅ | JWT signing secret |
| `CORS_ORIGIN` | ✅ | Comma-separated allowed origins |

### Consumer & Admin (`apps/*/.env.local`)

| Variable | Required | Description |
|----------|:--------:|-------------|
| `NEXT_PUBLIC_API_URL` | ✅ | Backend API base URL |

> ⚠️ **Never commit `.dev.vars` or `.env.local`** — only `.example` files are tracked in git.

---

## 🧪 Build & Verify

```bash
# Full monorepo build (type-check + compile all apps)
npm run build

# Type-check individual packages
cd packages/shared && npx tsc --noEmit      # Shared types
cd apps/backend    && npx tsc --noEmit      # Hono API
cd apps/consumer   && npx tsc --noEmit      # Consumer app
cd apps/admin      && npx tsc --noEmit      # Admin dashboard

# Lint all workspaces
npm run lint
```

---

## 📐 Project Principles

| Principle | How It's Implemented |
|-----------|---------------------|
| **Zero Hardcoded Content** | Every consumer-visible string is a database row in `site_config`, `hero_sections`, `process_steps`, etc. |
| **Clean Architecture** | Backend strictly layered: `routes → application → domain → infrastructure`. No DB calls in controllers. |
| **Edge-First** | Hono API runs on Cloudflare's V8 isolates — no cold starts, sub-50ms p99 globally. |
| **End-to-End Type Safety** | Shared `packages/shared` types + Zod schemas consumed by both frontend and backend. |
| **ISR Caching** | Consumer revalidates every 5 seconds — content is near-live, not stale. |
| **Defence-in-Depth Security** | JWT auth + Zod validation + RLS policies — three independent layers. |
| **Soft Deletes** | `is_deleted` flag on every table — no data is permanently destroyed. |
| **Optimistic Locking** | `version` column on every table — prevents silent concurrent write conflicts. |
| **Graceful Degradation** | Consumer renders fallback defaults if the API is unreachable. |
| **Single Source of Truth** | `packages/shared` owns all types and validators — never duplicated across apps. |

---

## 📜 License

**Private** — All rights reserved. © 2026 Rangaa Roots / Siddhu Saai.

---

<div align="center">

<img src="apps/consumer/public/App_Logo/app_icon.png" alt="Rangaa Roots" width="50" />

**Rooted in Tradition · Built with Modern Engineering**

*Next.js · Hono · Cloudflare Workers · Supabase · Turborepo*

</div>
