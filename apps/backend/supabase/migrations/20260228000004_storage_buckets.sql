-- ═══════════════════════════════════════════════════════════════
-- RANGAA ROOTS — 004: Storage Buckets
-- ═══════════════════════════════════════════════════════════════

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
    ('product-images', 'product-images', true, 5242880, ARRAY['image/jpeg','image/png','image/webp']),
    ('category-images', 'category-images', true, 5242880, ARRAY['image/jpeg','image/png','image/webp']),
    ('banner-images', 'banner-images', true, 10485760, ARRAY['image/jpeg','image/png','image/webp']),
    ('site-assets', 'site-assets', true, 5242880, ARRAY['image/jpeg','image/png','image/webp','image/svg+xml']),
    ('testimonial-avatars', 'testimonial-avatars', true, 2097152, ARRAY['image/jpeg','image/png','image/webp'])
ON CONFLICT (id) DO NOTHING;

-- Storage RLS: Public read, authenticated upload/delete
CREATE POLICY "Public read" ON storage.objects FOR SELECT USING (true);
CREATE POLICY "Auth upload" ON storage.objects FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Auth update" ON storage.objects FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Auth delete" ON storage.objects FOR DELETE USING (auth.role() = 'authenticated');
