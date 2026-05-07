-- ═══════════════════════════════════════════════════════════════
-- RANGAA ROOTS — 001: Core Tables
-- Creates all application tables with indexes
-- ═══════════════════════════════════════════════════════════════

-- 1. Site Settings
CREATE TABLE IF NOT EXISTS site_settings (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key         TEXT NOT NULL UNIQUE,
    value       TEXT NOT NULL DEFAULT '',
    type        TEXT NOT NULL DEFAULT 'text'
                CHECK (type IN ('text','image','link','color','json')),
    created_at  TIMESTAMPTZ DEFAULT now(),
    updated_at  TIMESTAMPTZ DEFAULT now()
);

-- 2. Categories
CREATE TABLE IF NOT EXISTS categories (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            TEXT NOT NULL,
    slug            TEXT NOT NULL UNIQUE,
    description     TEXT,
    icon            TEXT,
    image_url       TEXT,
    color_class     TEXT,
    display_order   INT DEFAULT 0,
    is_active       BOOLEAN DEFAULT true,
    created_at      TIMESTAMPTZ DEFAULT now(),
    updated_at      TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_categories_slug ON categories(slug);
CREATE INDEX IF NOT EXISTS idx_categories_active ON categories(is_active, display_order);

-- 3. Products
CREATE TABLE IF NOT EXISTS products (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            TEXT NOT NULL,
    slug            TEXT NOT NULL UNIQUE,
    description     TEXT,
    category_id     UUID NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    thumbnail_url   TEXT,
    is_active       BOOLEAN DEFAULT true,
    is_featured     BOOLEAN DEFAULT false,
    badge           TEXT CHECK (badge IN ('bestseller','new','organic')),
    rating          NUMERIC(2,1) DEFAULT 0,
    review_count    INT DEFAULT 0,
    features        TEXT[] DEFAULT '{}',
    display_order   INT DEFAULT 0,
    created_at      TIMESTAMPTZ DEFAULT now(),
    updated_at      TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_featured ON products(is_featured) WHERE is_featured = true;
CREATE INDEX IF NOT EXISTS idx_products_active ON products(is_active, display_order);

-- 4. Product Variants
CREATE TABLE IF NOT EXISTS product_variants (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id      UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    label           TEXT NOT NULL,
    price           NUMERIC(10,2) NOT NULL,
    original_price  NUMERIC(10,2),
    stock_qty       INT DEFAULT 0,
    is_default      BOOLEAN DEFAULT false,
    sku             TEXT,
    created_at      TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_variants_product ON product_variants(product_id);

-- 5. Product Images
CREATE TABLE IF NOT EXISTS product_images (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id      UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    image_url       TEXT NOT NULL,
    display_order   INT DEFAULT 0,
    created_at      TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_images_product ON product_images(product_id);

-- 6. Testimonials
CREATE TABLE IF NOT EXISTS testimonials (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_name   TEXT NOT NULL,
    location        TEXT,
    rating          INT CHECK (rating BETWEEN 1 AND 5),
    message         TEXT NOT NULL,
    avatar_url      TEXT,
    is_active       BOOLEAN DEFAULT true,
    display_order   INT DEFAULT 0,
    created_at      TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_testimonials_active ON testimonials(is_active, display_order);

-- 7. Banners
CREATE TABLE IF NOT EXISTS banners (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title            TEXT,
    subtitle         TEXT,
    image_url        TEXT NOT NULL,
    image_url_mobile TEXT,
    cta_text         TEXT,
    cta_link         TEXT,
    display_order    INT DEFAULT 0,
    is_active        BOOLEAN DEFAULT true,
    page             TEXT DEFAULT 'home'
                     CHECK (page IN ('home','category','shop')),
    created_at       TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_banners_active ON banners(is_active, page, display_order);

-- 8. WhatsApp Config
CREATE TABLE IF NOT EXISTS whatsapp_config (
    id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phone_number             TEXT NOT NULL DEFAULT '+918610787151',
    group_link               TEXT,
    floating_button_enabled  BOOLEAN DEFAULT true,
    order_message_template   TEXT DEFAULT 'Hi, I want to order {product} - {variant} from Rangaa Roots',
    updated_at               TIMESTAMPTZ DEFAULT now()
);

-- 9. Orders
CREATE TABLE IF NOT EXISTS orders (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number     TEXT NOT NULL UNIQUE,
    customer_name    TEXT NOT NULL,
    customer_phone   TEXT NOT NULL,
    customer_email   TEXT,
    product_id       UUID REFERENCES products(id),
    variant_id       UUID REFERENCES product_variants(id),
    quantity         INT DEFAULT 1,
    total_amount     NUMERIC(10,2) NOT NULL,
    status           TEXT DEFAULT 'pending'
                     CHECK (status IN ('pending','confirmed','processing',
                                       'shipping','delivered','cancelled')),
    notes            TEXT,
    delivery_address TEXT,
    created_at       TIMESTAMPTZ DEFAULT now(),
    updated_at       TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_date ON orders(created_at DESC);

-- 10. Audit Log
CREATE TABLE IF NOT EXISTS audit_log (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id      UUID,
    action       TEXT NOT NULL,
    entity_type  TEXT NOT NULL,
    entity_id    UUID,
    old_data     JSONB,
    new_data     JSONB,
    ip_address   INET,
    user_agent   TEXT,
    created_at   TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_audit_entity ON audit_log(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_date ON audit_log(created_at DESC);
