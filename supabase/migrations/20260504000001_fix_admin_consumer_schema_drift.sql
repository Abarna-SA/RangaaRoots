-- Fix schema drift exposed by the admin and consumer flows.

ALTER TABLE testimonials ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE products ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ DEFAULT NULL;
ALTER TABLE categories ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ DEFAULT NULL;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ DEFAULT NULL;

CREATE INDEX IF NOT EXISTS idx_testimonials_not_deleted
    ON testimonials(display_order)
    WHERE is_deleted = false;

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
        'avg_order_value',   (SELECT COALESCE(ROUND(AVG(total_amount)::numeric, 2), 0) FROM orders WHERE deleted_at IS NULL AND status != 'cancelled'),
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

CREATE OR REPLACE FUNCTION safe_delete_category(
    p_category_id UUID
) RETURNS VOID AS $$
DECLARE v_product_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO v_product_count
    FROM products
    WHERE category_id = p_category_id
      AND deleted_at IS NULL
      AND is_active = true;

    IF v_product_count > 0 THEN
        RAISE EXCEPTION 'CONFLICT: Cannot delete category with % active products', v_product_count;
    END IF;

    UPDATE categories
    SET deleted_at = NOW(),
        is_active = false
    WHERE id = p_category_id
      AND deleted_at IS NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
