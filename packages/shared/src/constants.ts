// ═══════════════════════════════════════════════════
// Shared Constants
// ═══════════════════════════════════════════════════

export const TABLE_NAMES = {
    SITE_SETTINGS: 'site_settings',
    SITE_CONFIG: 'site_config',
    HERO_SECTIONS: 'hero_sections',
    PROCESS_STEPS: 'process_steps',
    PAGE_SECTIONS: 'page_sections',
    CATEGORIES: 'categories',
    PRODUCTS: 'products',
    PRODUCT_VARIANTS: 'product_variants',
    PRODUCT_IMAGES: 'product_images',
    TESTIMONIALS: 'testimonials',
    BANNERS: 'banners',
    WHATSAPP_CONFIG: 'whatsapp_config',
    ORDERS: 'orders',
    AUDIT_LOG: 'audit_log',
} as const;

export const STORAGE_BUCKETS = {
    PRODUCTS: 'product-images',
    CATEGORIES: 'category-images',
    BANNERS: 'banner-images',
    ASSETS: 'site-assets',
    AVATARS: 'testimonial-avatars',
} as const;

export const ORDER_STATUSES = [
    'pending',
    'confirmed',
    'processing',
    'shipping',
    'delivered',
    'cancelled',
] as const;

export const BADGE_TYPES = ['bestseller', 'new', 'organic'] as const;

export const SETTING_TYPES = ['text', 'image', 'link', 'color', 'json'] as const;

export const BANNER_PAGES = ['home', 'category', 'shop'] as const;

export const DEFAULT_PAGE_SIZE = 20;
