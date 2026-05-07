-- ═══════════════════════════════════════════════════════════════════
-- MIGRATION: 20260418000001_audit_logs_and_functions.sql
-- Purpose:   audit_logs table + dashboard/product helper functions
-- Direction: UP
-- ═══════════════════════════════════════════════════════════════════

-- ──────────────────────────────────────
-- 1. audit_logs table
-- ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS audit_logs (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id     UUID,
    action       VARCHAR(20) NOT NULL
        CHECK (action IN ('CREATE', 'UPDATE', 'DELETE', 'RESTORE', 'PURGE', 'LOGIN', 'LOGOUT', 'FAILED_LOGIN')),
    entity_type  VARCHAR(50) NOT NULL,
    entity_id    UUID,
    old_data     JSONB DEFAULT NULL,
    new_data     JSONB DEFAULT NULL,
    ip_address   TEXT DEFAULT NULL,
    user_agent   TEXT DEFAULT NULL,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_admin    ON audit_logs(admin_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity   ON audit_logs(entity_type, entity_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action   ON audit_logs(action, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created  ON audit_logs(created_at DESC);

-- Enable RLS: only admins can read audit logs
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admins can read audit_logs') THEN
        CREATE POLICY "Admins can read audit_logs" ON audit_logs FOR SELECT
            USING (auth.role() = 'service_role');
    END IF;
END $$;

-- ──────────────────────────────────────
-- 2. get_dashboard_stats() function
-- ──────────────────────────────────────
CREATE OR REPLACE FUNCTION get_dashboard_stats()
RETURNS JSON AS $$
DECLARE result JSON;
BEGIN
    SELECT json_build_object(
        'total_orders',      (SELECT COUNT(*) FROM orders WHERE deleted_at IS NULL),
        'total_revenue',     (SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE deleted_at IS NULL AND status != 'cancelled'),
        'pending_orders',    (SELECT COUNT(*) FROM orders WHERE status = 'pending' AND deleted_at IS NULL),
        'orders_today',      (SELECT COUNT(*) FROM orders WHERE created_at >= CURRENT_DATE AND deleted_at IS NULL),
        'total_products',    (SELECT COUNT(*) FROM products WHERE deleted_at IS NULL),
        'inactive_products', (SELECT COUNT(*) FROM products WHERE is_active = FALSE AND deleted_at IS NULL),
        'total_categories',  (SELECT COUNT(*) FROM categories WHERE deleted_at IS NULL),
        'avg_order_value',   (SELECT ROUND(AVG(total_amount)::numeric, 2) FROM orders WHERE deleted_at IS NULL AND status != 'cancelled'),
        'top_products', (
            SELECT COALESCE(json_agg(t), '[]'::json) FROM (
                SELECT p.name AS product_name,
                       COUNT(o.id) AS order_count,
                       SUM(o.total_amount) AS revenue
                FROM orders o
                JOIN products p ON o.product_id = p.id
                WHERE o.deleted_at IS NULL
                GROUP BY p.id, p.name
                ORDER BY order_count DESC
                LIMIT 5
            ) t
        )
    ) INTO result;
    RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ──────────────────────────────────────
-- 3. create_product_with_variants() function
-- ──────────────────────────────────────
CREATE OR REPLACE FUNCTION create_product_with_variants(
    p_product  JSONB,
    p_variants JSONB[]
) RETURNS JSONB AS $$
DECLARE
    v_product_id UUID;
    v_result     JSONB;
    v_variant    JSONB;
BEGIN
    INSERT INTO products (
        name, slug, description, category_id,
        thumbnail_url, badge, rating, review_count, features,
        is_active, is_featured, display_order
    )
    SELECT
        p_product->>'name',
        p_product->>'slug',
        p_product->>'description',
        (p_product->>'category_id')::UUID,
        NULLIF(p_product->>'thumbnail_url', ''),
        NULLIF(p_product->>'badge', ''),
        COALESCE((p_product->>'rating')::NUMERIC, 0),
        COALESCE((p_product->>'review_count')::INTEGER, 0),
        COALESCE(
            ARRAY(SELECT jsonb_array_elements_text(COALESCE(p_product->'features', '[]'::jsonb))),
            ARRAY[]::TEXT[]
        ),
        COALESCE((p_product->>'is_active')::BOOLEAN, true),
        COALESCE((p_product->>'is_featured')::BOOLEAN, false),
        COALESCE((p_product->>'display_order')::INTEGER, 0)
    RETURNING id INTO v_product_id;

    FOREACH v_variant IN ARRAY p_variants LOOP
        INSERT INTO product_variants (
            product_id, label, price, original_price,
            sku, stock_qty, is_default
        ) VALUES (
            v_product_id,
            v_variant->>'label',
            (v_variant->>'price')::NUMERIC,
            NULLIF(v_variant->>'original_price', '')::NUMERIC,
            NULLIF(v_variant->>'sku', ''),
            COALESCE((v_variant->>'stock_qty')::INTEGER, 0),
            COALESCE((v_variant->>'is_default')::BOOLEAN, false)
        );
    END LOOP;

    SELECT json_build_object(
        'id',       p.id,
        'name',     p.name,
        'slug',     p.slug,
        'variants', (
            SELECT json_agg(v.*) FROM product_variants v WHERE v.product_id = p.id
        )
    )::JSONB INTO v_result
    FROM products p WHERE p.id = v_product_id;

    RETURN v_result;
EXCEPTION
    WHEN unique_violation THEN
        RAISE EXCEPTION 'CONFLICT: Slug or SKU already exists';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ──────────────────────────────────────
-- 4. safe_delete_category() function
-- ──────────────────────────────────────
CREATE OR REPLACE FUNCTION safe_delete_category(
    p_category_id UUID
) RETURNS VOID AS $$
DECLARE v_product_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO v_product_count
    FROM products
    WHERE category_id = p_category_id AND deleted_at IS NULL;

    IF v_product_count > 0 THEN
        RAISE EXCEPTION 'CONFLICT: Cannot delete category with % active products', v_product_count;
    END IF;

    UPDATE categories
    SET deleted_at = NOW()
    WHERE id = p_category_id AND deleted_at IS NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ═══════════════════════════════════════════════════════════════════
-- DOWN (rollback)
-- ═══════════════════════════════════════════════════════════════════
-- DROP FUNCTION IF EXISTS safe_delete_category(UUID);
-- DROP FUNCTION IF EXISTS create_product_with_variants(JSONB, JSONB[]);
-- DROP FUNCTION IF EXISTS get_dashboard_stats();
-- DROP TABLE IF EXISTS audit_logs;
