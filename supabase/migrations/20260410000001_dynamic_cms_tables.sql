-- ═══════════════════════════════════════════════════════════════════
-- MIGRATION: 20260410000001_dynamic_cms_tables.sql
-- Purpose: Create tables for fully dynamic consumer content
-- Direction: UP
-- ═══════════════════════════════════════════════════════════════════

-- ──────────────────────────────────────
-- 1. site_config (key-value config store)
-- ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS site_config (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key VARCHAR(100) NOT NULL,
    value TEXT NOT NULL DEFAULT '',
    value_type VARCHAR(20) NOT NULL DEFAULT 'text'
        CHECK (value_type IN ('text', 'url', 'email', 'phone', 'json', 'number', 'boolean', 'color')),
    group_name VARCHAR(50) NOT NULL DEFAULT 'general',
    label VARCHAR(100) NOT NULL DEFAULT '',
    description TEXT DEFAULT '',
    display_order INT NOT NULL DEFAULT 0,
    is_required BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    version INT NOT NULL DEFAULT 1,
    is_deleted BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT uq_site_config_key UNIQUE (key)
);

CREATE INDEX IF NOT EXISTS idx_site_config_group ON site_config(group_name) WHERE is_deleted = false;
CREATE INDEX IF NOT EXISTS idx_site_config_key ON site_config(key) WHERE is_deleted = false;

-- ──────────────────────────────────────
-- 2. hero_sections
-- ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS hero_sections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(200) NOT NULL,
    subtitle VARCHAR(200) DEFAULT '',
    tagline VARCHAR(500) DEFAULT '',
    quote VARCHAR(500) DEFAULT '',
    bg_image_url TEXT NOT NULL,
    bg_image_alt VARCHAR(300) DEFAULT '',
    logo_url TEXT DEFAULT NULL,
    cta_primary_text VARCHAR(50) DEFAULT 'Shop Now',
    cta_primary_link VARCHAR(200) DEFAULT '#products',
    cta_primary_style VARCHAR(20) DEFAULT 'primary'
        CHECK (cta_primary_style IN ('primary', 'secondary', 'outline', 'ghost')),
    cta_secondary_text VARCHAR(50) DEFAULT '',
    cta_secondary_link VARCHAR(200) DEFAULT '',
    cta_secondary_style VARCHAR(20) DEFAULT 'secondary'
        CHECK (cta_secondary_style IN ('primary', 'secondary', 'outline', 'ghost')),
    position VARCHAR(30) NOT NULL DEFAULT 'home'
        CHECK (position IN ('home', 'shop', 'category', 'campaign')),
    is_active BOOLEAN NOT NULL DEFAULT true,
    display_order INT NOT NULL DEFAULT 0,
    starts_at TIMESTAMPTZ DEFAULT NULL,
    ends_at TIMESTAMPTZ DEFAULT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    version INT NOT NULL DEFAULT 1,
    is_deleted BOOLEAN NOT NULL DEFAULT false
);

CREATE INDEX IF NOT EXISTS idx_hero_sections_active ON hero_sections(position, is_active) WHERE is_deleted = false;

-- ──────────────────────────────────────
-- 3. process_steps
-- ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS process_steps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    section_id VARCHAR(50) NOT NULL DEFAULT 'soil_to_soul',
    step_number VARCHAR(5) NOT NULL DEFAULT '01',
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    image_url TEXT DEFAULT NULL,
    image_alt VARCHAR(300) DEFAULT '',
    icon VARCHAR(10) DEFAULT '🌿',
    accent_color VARCHAR(100) DEFAULT 'from-emerald-600 to-green-800',
    stat_value VARCHAR(20) DEFAULT NULL,
    stat_label VARCHAR(50) DEFAULT NULL,
    display_order INT NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    version INT NOT NULL DEFAULT 1,
    is_deleted BOOLEAN NOT NULL DEFAULT false
);

CREATE INDEX IF NOT EXISTS idx_process_steps_section ON process_steps(section_id, display_order) WHERE is_deleted = false AND is_active = true;

-- ──────────────────────────────────────
-- 4. page_sections
-- ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS page_sections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    section_key VARCHAR(50) NOT NULL,
    title VARCHAR(200) DEFAULT '',
    subtitle VARCHAR(500) DEFAULT '',
    label VARCHAR(100) DEFAULT '',
    config JSONB NOT NULL DEFAULT '{}',
    bg_image_url TEXT DEFAULT NULL,
    bg_image_alt VARCHAR(300) DEFAULT '',
    is_active BOOLEAN NOT NULL DEFAULT true,
    display_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    version INT NOT NULL DEFAULT 1,
    is_deleted BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT uq_page_sections_key UNIQUE (section_key)
);

CREATE INDEX IF NOT EXISTS idx_page_sections_key ON page_sections(section_key) WHERE is_deleted = false;

-- ──────────────────────────────────────
-- 5. Extend testimonials table
-- ──────────────────────────────────────
ALTER TABLE testimonials ADD COLUMN IF NOT EXISTS product_tag VARCHAR(100) DEFAULT '';
ALTER TABLE testimonials ADD COLUMN IF NOT EXISTS initials VARCHAR(5) DEFAULT '';
ALTER TABLE testimonials ADD COLUMN IF NOT EXISTS avatar_color VARCHAR(100) DEFAULT 'from-emerald-500 to-green-600';
ALTER TABLE testimonials ADD COLUMN IF NOT EXISTS is_verified BOOLEAN NOT NULL DEFAULT false;

-- ──────────────────────────────────────
-- 6. Extend whatsapp_config table
-- ──────────────────────────────────────
ALTER TABLE whatsapp_config ADD COLUMN IF NOT EXISTS welcome_message TEXT DEFAULT 'Hi! I''m interested in Rangaa Roots products.';
ALTER TABLE whatsapp_config ADD COLUMN IF NOT EXISTS cta_heading VARCHAR(100) DEFAULT 'Have questions?';
ALTER TABLE whatsapp_config ADD COLUMN IF NOT EXISTS cta_subheading VARCHAR(200) DEFAULT 'Talk to us on WhatsApp';
ALTER TABLE whatsapp_config ADD COLUMN IF NOT EXISTS cta_button_text VARCHAR(50) DEFAULT 'Get in Touch';
ALTER TABLE whatsapp_config ADD COLUMN IF NOT EXISTS group_member_count VARCHAR(20) DEFAULT '2,500+';
ALTER TABLE whatsapp_config ADD COLUMN IF NOT EXISTS group_welcome_message TEXT DEFAULT 'Hi! I want to join the Rangaa Roots community';

-- ──────────────────────────────────────
-- 7. Auto-update triggers
-- ──────────────────────────────────────
CREATE OR REPLACE FUNCTION trigger_set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    NEW.version = COALESCE(OLD.version, 0) + 1;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'set_updated_at_site_config') THEN
        CREATE TRIGGER set_updated_at_site_config BEFORE UPDATE ON site_config FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'set_updated_at_hero_sections') THEN
        CREATE TRIGGER set_updated_at_hero_sections BEFORE UPDATE ON hero_sections FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'set_updated_at_process_steps') THEN
        CREATE TRIGGER set_updated_at_process_steps BEFORE UPDATE ON process_steps FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'set_updated_at_page_sections') THEN
        CREATE TRIGGER set_updated_at_page_sections BEFORE UPDATE ON page_sections FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();
    END IF;
END $$;

-- ──────────────────────────────────────
-- 8. RLS Policies
-- ──────────────────────────────────────
ALTER TABLE site_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE hero_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE process_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE page_sections ENABLE ROW LEVEL SECURITY;

-- Public read policies
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can read site_config') THEN
        CREATE POLICY "Public can read site_config" ON site_config FOR SELECT USING (is_deleted = false);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can read hero_sections') THEN
        CREATE POLICY "Public can read hero_sections" ON hero_sections FOR SELECT USING (is_deleted = false AND is_active = true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can read process_steps') THEN
        CREATE POLICY "Public can read process_steps" ON process_steps FOR SELECT USING (is_deleted = false AND is_active = true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can read page_sections') THEN
        CREATE POLICY "Public can read page_sections" ON page_sections FOR SELECT USING (is_deleted = false AND is_active = true);
    END IF;
END $$;

-- ──────────────────────────────────────
-- 9. Seed Data (Real production defaults)
-- ──────────────────────────────────────

-- Brand config
INSERT INTO site_config (key, value, value_type, group_name, label, description, display_order, is_required) VALUES
    ('brand_name', 'Rangaa Roots', 'text', 'brand', 'Brand Name', 'Display name across the site', 1, true),
    ('tagline', 'Tradition you can taste, Purity you can trust.', 'text', 'brand', 'Tagline', 'Brand tagline shown in footer and hero', 2, true),
    ('logo_url', '/App_Logo/app_icon.png', 'url', 'brand', 'Logo URL', 'Path or URL to brand logo', 3, true),
    ('footer_tagline', 'Rooted in tradition. Growing with trust.', 'text', 'brand', 'Footer Tagline', 'Short tagline at bottom of footer', 4, false),
    ('copyright_text', '© {year} Rangaa Roots. All rights reserved.', 'text', 'brand', 'Copyright Text', '{year} is auto-replaced', 5, false)
ON CONFLICT (key) DO NOTHING;

-- SEO config
INSERT INTO site_config (key, value, value_type, group_name, label, description, display_order, is_required) VALUES
    ('seo_title', 'Rangaa Roots | 100% Pure Natural Products Store', 'text', 'seo', 'Page Title', 'Browser tab title (max 60 chars)', 1, true),
    ('seo_description', 'Tradition you can taste, Purity you can trust. Discover authentic organic products from Tamil Nadu''s fertile lands - Rice, Millets, Ghee, Oils & more.', 'text', 'seo', 'Meta Description', 'Search engine description (max 155 chars)', 2, true),
    ('seo_keywords', '["organic","natural","Tamil Nadu","rice","millets","ghee","pure","traditional","farmers","Rangaa Roots"]', 'json', 'seo', 'Meta Keywords', 'JSON array of keywords', 3, false),
    ('og_image_url', '/App_Logo/app_icon.png', 'url', 'seo', 'OG Image', 'Image shown when shared on social media', 4, false)
ON CONFLICT (key) DO NOTHING;

-- Contact config
INSERT INTO site_config (key, value, value_type, group_name, label, description, display_order, is_required) VALUES
    ('contact_phone', '+918610787151', 'phone', 'contact', 'Phone Number', 'Business phone with country code', 1, true),
    ('contact_phone_display', '+91 86107 87151', 'text', 'contact', 'Phone Display', 'Formatted phone for display', 2, false),
    ('contact_email', 'rangaanaturals@gmail.com', 'email', 'contact', 'Email Address', 'Business email address', 3, true),
    ('contact_address', 'Trichy, Tamil Nadu, India', 'text', 'contact', 'Address', 'Physical address', 4, true)
ON CONFLICT (key) DO NOTHING;

-- Social config
INSERT INTO site_config (key, value, value_type, group_name, label, description, display_order, is_required) VALUES
    ('social_whatsapp', 'https://wa.me/918610787151', 'url', 'social', 'WhatsApp URL', 'Direct WhatsApp chat link', 1, false),
    ('social_instagram', '', 'url', 'social', 'Instagram URL', 'Instagram profile link', 2, false),
    ('social_facebook', '', 'url', 'social', 'Facebook URL', 'Facebook page link', 3, false),
    ('social_youtube', '', 'url', 'social', 'YouTube URL', 'YouTube channel link', 4, false)
ON CONFLICT (key) DO NOTHING;

-- Footer config
INSERT INTO site_config (key, value, value_type, group_name, label, description, display_order) VALUES
    ('footer_company_links', '[{"label":"Our Story","href":"#story"},{"label":"Quality","href":"#quality"},{"label":"Shop All","href":"/shop"}]', 'json', 'footer', 'Company Links', 'Footer company navigation links', 1),
    ('footer_description', 'Tradition you can taste, Purity you can trust. Authentic organic products from Tamil Nadu''s fertile lands.', 'text', 'footer', 'Footer Description', 'Short brand description in footer', 2)
ON CONFLICT (key) DO NOTHING;

-- Navigation config
INSERT INTO site_config (key, value, value_type, group_name, label, description, display_order) VALUES
    ('nav_story_links', '[{"href":"#story","label":"Our Journey","icon":"📜"},{"href":"#heritage","label":"Heritage","icon":"🏛️"},{"href":"#whyus","label":"Why Rangaa","icon":"✨"}]', 'json', 'navigation', 'Our Story Menu', 'Dropdown items under Our Story', 1),
    ('nav_quality_links', '[{"href":"#quality","label":"Quality Promise","icon":"🛡️"},{"href":"#bestsellers","label":"Bestsellers","icon":"⭐"},{"href":"#testimonials","label":"Reviews","icon":"💬"}]', 'json', 'navigation', 'Quality Menu', 'Dropdown items under Quality', 2)
ON CONFLICT (key) DO NOTHING;

-- Hero Section
INSERT INTO hero_sections (title, subtitle, tagline, quote, bg_image_url, bg_image_alt, cta_primary_text, cta_primary_link, cta_secondary_text, cta_secondary_link, position, is_active) VALUES
    ('Tradition You Can Taste', 'Purity You Can Trust', 'Nature''s finest, harvested with love from Tamil Nadu''s fertile lands', 'From our farms to your family — pure, organic, timeless', '/images/farmland-bg.png', 'Lush green paddy fields in Tamil Nadu', 'Shop Now', '#products', 'Our Story', '#story', 'home', true);

-- Process Steps — Soil to Soul
INSERT INTO process_steps (section_id, step_number, title, description, image_url, image_alt, accent_color, display_order) VALUES
    ('soil_to_soul', '01', 'Ancient Land, Living Soil', 'Our farmers follow time-tested methods passed down through generations. No tractors, no chemicals — just the ancient bond between farmer, ox, and earth.', '/images/farmaer+ox-ploughing.png', 'Farmer ploughing land with oxen in Tamil Nadu', 'from-emerald-600 to-green-800', 0),
    ('soil_to_soul', '02', 'Sacred Cattle, Pure Heritage', 'Our native breeds roam freely on organic pastures. Their well-being is our priority — no hormones, no artificial feeds, just nature''s way.', '/images/clam-cow.png', 'Native Indian cow in green farmland', 'from-amber-600 to-orange-800', 1),
    ('soil_to_soul', '03', 'Nurtured by Nature', 'Every grain and seed grows in mineral-rich soil, nourished by monsoon rains and traditional irrigation. Zero pesticides, zero compromise.', '/images/close-up-crops.png', 'Close-up of healthy paddy crops with morning dew', 'from-lime-600 to-emerald-800', 2),
    ('soil_to_soul', '04', 'Strength in Heritage', 'Our products carry the strength of Tamil culture — from Jallikattu bulls to temple traditions. Every purchase supports this living heritage.', '/images/jallikattu-bull-cow.png', 'Powerful Jallikattu bull representing Tamil heritage', 'from-red-700 to-amber-900', 3);

-- Process Steps — Quality Promise
INSERT INTO process_steps (section_id, step_number, title, description, icon, accent_color, stat_value, stat_label, display_order) VALUES
    ('quality_promise', '01', 'Ethical Sourcing', 'Direct partnerships with 100+ small-scale organic farmers across Tamil Nadu. Fair prices, fair practices.', '🌱', 'from-emerald-500 to-green-600', '100+', 'Farmers', 0),
    ('quality_promise', '02', 'Quality Control', 'Every batch undergoes rigorous lab testing. FSSAI certified, pesticide-free, and heavy-metal tested.', '🔬', 'from-blue-500 to-indigo-600', 'Every', 'Batch', 1),
    ('quality_promise', '03', 'Sustainability', 'Eco-friendly packaging, zero-waste processing, and carbon-conscious logistics.', '♻️', 'from-teal-500 to-cyan-600', 'Zero', 'Waste', 2),
    ('quality_promise', '04', 'Continuous Improvement', 'We listen, learn, and evolve. Your feedback shapes our future products and processes.', '📈', 'from-amber-500 to-orange-600', '5+', 'Years', 3);

-- Page Sections
INSERT INTO page_sections (section_key, title, subtitle, label, bg_image_url, bg_image_alt, config) VALUES
    ('heritage_block', 'Where the Cauvery whispers and temples rise,', 'our roots run deep in Tamil soil.', 'Rooted in Heritage', '/images/temple+kollidam-bridge.png', 'Srirangam Temple and Kollidam Bridge landscape', '{"description":"From the ancient temple town of Srirangam, where the sacred Cauvery nourishes the land, our family has farmed for generations. Every product carries this legacy of purity.","location":"Srirangam, Trichy — Tamil Nadu","stats":[{"value":"2000+","label":"Years of Heritage","icon":"🏛️"},{"value":"100%","label":"Traditional Methods","icon":"🌿"},{"value":"50+","label":"Local Farmers","icon":"🧑‍🌾"},{"value":"Zero","label":"Chemicals Used","icon":"🚫"}]}')
ON CONFLICT (section_key) DO NOTHING;

INSERT INTO page_sections (section_key, title, subtitle, label, config) VALUES
    ('why_choose_us', 'Why Choose', 'Rangaa Roots?', 'Why Rangaa Roots', '{"pillars":[{"icon":"🌿","highlight":"Zero chemicals","gradient":"from-emerald-500 to-green-600","bgGlow":"bg-emerald-500/5"},{"icon":"👨‍🌾","highlight":"100+ families","gradient":"from-amber-500 to-orange-600","bgGlow":"bg-amber-500/5"},{"icon":"🔬","highlight":"FSSAI certified","gradient":"from-blue-500 to-indigo-600","bgGlow":"bg-blue-500/5"},{"icon":"🚚","highlight":"Pan-India","gradient":"from-violet-500 to-purple-600","bgGlow":"bg-violet-500/5"}],"comparison":[{"icon":"🌾","label":"Sourcing","us":"Direct from farmers","them":"Middlemen chain"},{"icon":"🧪","label":"Chemicals","us":"Zero pesticides","them":"Chemical additives"},{"icon":"🔬","label":"Testing","us":"Every batch tested","them":"Rarely tested"},{"icon":"⚙️","label":"Processing","us":"Traditional methods","them":"Machine processed"},{"icon":"📦","label":"Freshness","us":"Farm to home","them":"Months in storage"}],"certifications":[{"icon":"🛡️","label":"FSSAI\nCertified"},{"icon":"🧪","label":"Lab\nTested"},{"icon":"🌱","label":"100%\nOrganic"},{"icon":"🤝","label":"Fair\nTrade"},{"icon":"📦","label":"Safe\nPackaging"}]}')
ON CONFLICT (section_key) DO NOTHING;

INSERT INTO page_sections (section_key, title, config) VALUES
    ('trust_bar', 'Trust Bar', '{"badges":[{"icon":"🛡️","text_key":"fssai"},{"icon":"🌿","text_key":"organic"},{"icon":"⭐","text_key":"happyFamilies"},{"icon":"👨‍🌾","text_key":"farmers"},{"icon":"🚚","text_key":"freeDelivery"}]}')
ON CONFLICT (section_key) DO NOTHING;

INSERT INTO page_sections (section_key, title, label, config, bg_image_url, bg_image_alt) VALUES
    ('join_community', 'Join the Rangaa Roots Family', 'Community', '{"perks":[{"icon":"🎁","title":"Exclusive Offers","desc":"Members-only discounts & early access"},{"icon":"🌾","title":"Fresh Launches","desc":"Be first to try new products"},{"icon":"📖","title":"Farm Recipes","desc":"Seasonal recipes from our community"},{"icon":"📦","title":"Free Delivery","desc":"On orders above ₹499 for members"}],"social_proof":[{"icon":"💬","value":"Active Daily","label":"Community Chat"},{"icon":"🎉","value":"Weekly","label":"Exclusive Deals"},{"icon":"🌿","value":"Monthly","label":"Farm Updates"}]}', '/images/scroll-story-cinematic-frame.png', 'Farm background')
ON CONFLICT (section_key) DO NOTHING;

INSERT INTO page_sections (section_key, title, config) VALUES
    ('testimonials_section', 'Loved by Families Across India', '{"trust_stats":[{"stat":"500+","label":"Happy Reviews"},{"stat":"4.8★","label":"Average Rating"},{"stat":"98%","label":"Would Recommend"},{"stat":"12+","label":"Cities Served"}],"verified_badge_text":"Verified Buyer","aggregate_rating":"4.8","review_count_display":"from 500+ reviews"}')
ON CONFLICT (section_key) DO NOTHING;
