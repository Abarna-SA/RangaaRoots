-- ═══════════════════════════════════════════════════════════════
-- RANGAA ROOTS — 003: Row Level Security Policies
-- ═══════════════════════════════════════════════════════════════

-- Enable RLS on all tables
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE whatsapp_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

-- ── Consumer: Public read access (anon) ──
CREATE POLICY "anon_select" ON site_settings FOR SELECT USING (true);
CREATE POLICY "anon_select" ON categories FOR SELECT USING (true);
CREATE POLICY "anon_select" ON products FOR SELECT USING (true);
CREATE POLICY "anon_select" ON product_variants FOR SELECT USING (true);
CREATE POLICY "anon_select" ON product_images FOR SELECT USING (true);
CREATE POLICY "anon_select" ON testimonials FOR SELECT USING (true);
CREATE POLICY "anon_select" ON banners FOR SELECT USING (true);
CREATE POLICY "anon_select" ON whatsapp_config FOR SELECT USING (true);

-- ── Admin: Authenticated full access ──
CREATE POLICY "auth_all" ON site_settings FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "auth_all" ON categories FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "auth_all" ON products FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "auth_all" ON product_variants FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "auth_all" ON product_images FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "auth_all" ON testimonials FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "auth_all" ON banners FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "auth_all" ON whatsapp_config FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "auth_all" ON orders FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "auth_read" ON audit_log FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "auth_insert" ON audit_log FOR INSERT WITH CHECK (auth.role() = 'authenticated');
