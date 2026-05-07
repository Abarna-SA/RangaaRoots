-- Header controls used by the consumer navigation.
-- This migration is intentionally idempotent:
-- - missing keys are inserted with defaults
-- - existing values are preserved
-- - metadata is repaired so the admin Site Settings page can group/display them
INSERT INTO site_config (key, value, value_type, group_name, label, description, display_order, is_required) VALUES
    ('show_products_menu', 'true', 'boolean', 'header', 'Show Products Menu', 'Show or hide the Products dropdown in the consumer header', 1, false),
    ('show_story_menu', 'true', 'boolean', 'header', 'Show Story Menu', 'Show or hide the Our Story dropdown in the consumer header', 2, false),
    ('show_quality_menu', 'true', 'boolean', 'header', 'Show Quality Menu', 'Show or hide the Quality dropdown in the consumer header', 3, false),
    ('show_contact_link', 'true', 'boolean', 'header', 'Show Contact Link', 'Show or hide the contact/community link in the consumer header', 4, false),
    ('show_language_switcher', 'true', 'boolean', 'header', 'Show Language Switcher', 'Show or hide the EN/Tamil language pill in the consumer header', 5, false),
    ('show_theme_toggle', 'true', 'boolean', 'header', 'Show Theme Toggle', 'Show or hide the dark mode toggle in the consumer header', 6, false),
    ('contact_link_href', '#community', 'text', 'header', 'Contact Link Target', 'Header contact link href, such as #community or /contact', 7, false)
ON CONFLICT (key) DO UPDATE SET
    group_name = EXCLUDED.group_name,
    label = EXCLUDED.label,
    description = EXCLUDED.description,
    value_type = EXCLUDED.value_type,
    display_order = EXCLUDED.display_order,
    is_required = EXCLUDED.is_required,
    is_deleted = false,
    updated_at = now();
