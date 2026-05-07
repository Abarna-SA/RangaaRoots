-- ═══════════════════════════════════════════════════════════════
-- RANGAA ROOTS — 005: Seed Data
-- ═══════════════════════════════════════════════════════════════

-- Default WhatsApp Config
INSERT INTO whatsapp_config (phone_number, order_message_template)
VALUES ('+918610787151', 'Hi, I want to order {product} - {variant} from Rangaa Roots')
ON CONFLICT DO NOTHING;

-- Default Site Settings
INSERT INTO site_settings (key, value, type) VALUES
    ('brand_name', 'Rangaa Roots', 'text'),
    ('tagline', 'Tradition you can taste, Purity you can trust', 'text'),
    ('contact_phone', '+91 86107 87151', 'text'),
    ('contact_email', 'rangaanaturals@gmail.com', 'text'),
    ('contact_address', 'Trichy, Tamil Nadu, India', 'text'),
    ('seo_title', 'Rangaa Roots | 100% Pure Natural Products', 'text'),
    ('seo_description', 'Discover authentic organic and natural products from Tamil Nadu', 'text'),
    ('instagram_url', 'https://instagram.com/rangaanaturals', 'link'),
    ('facebook_url', 'https://facebook.com/rangaanaturals', 'link')
ON CONFLICT (key) DO NOTHING;

-- Sample Categories
INSERT INTO categories (name, slug, icon, display_order, is_active) VALUES
    ('Traditional Rice', 'traditional-rice', '🌾', 1, true),
    ('Cold Pressed Oils', 'cold-pressed-oils', '🫒', 2, true),
    ('Natural Spices', 'natural-spices', '🌶️', 3, true),
    ('Millets & Grains', 'millets-grains', '🌿', 4, true),
    ('Jaggery & Sweeteners', 'jaggery-sweeteners', '🍯', 5, true)
ON CONFLICT (slug) DO NOTHING;
