-- Make brand image settings user-facing in the admin UI.
-- Values are preserved; only labels/descriptions/order metadata are updated.

UPDATE site_config
SET
    label = 'Brand Logo',
    description = 'Upload the logo shown on the storefront header, hero, footer, and browser icon.',
    group_name = 'brand',
    value_type = 'url',
    display_order = 3,
    is_required = true,
    is_deleted = false,
    updated_at = NOW()
WHERE key = 'logo_url';

UPDATE site_config
SET
    label = 'Social Share Image',
    description = 'Upload the image shown when the storefront is shared on social media.',
    group_name = 'seo',
    value_type = 'url',
    display_order = 4,
    is_deleted = false,
    updated_at = NOW()
WHERE key = 'og_image_url';
