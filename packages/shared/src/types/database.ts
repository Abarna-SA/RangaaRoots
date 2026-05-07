// ═══════════════════════════════════════════════════
// Rangaa Roots — Database Type Definitions
// Shared between backend API and admin/consumer apps
// ═══════════════════════════════════════════════════

// ── Categories ──
export interface Category {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    icon: string | null;
    image_url: string | null;
    color_class: string | null;
    display_order: number;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

export type CategoryInsert = Omit<Category, 'id' | 'created_at' | 'updated_at'>;
export type CategoryUpdate = Partial<CategoryInsert>;

// ── Products ──
export interface Product {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    category_id: string;
    thumbnail_url: string | null;
    is_active: boolean;
    is_featured: boolean;
    badge: 'bestseller' | 'new' | 'organic' | null;
    rating: number;
    review_count: number;
    features: string[];
    display_order: number;
    created_at: string;
    updated_at: string;
}

export type ProductInsert = Omit<Product, 'id' | 'created_at' | 'updated_at'>;
export type ProductUpdate = Partial<ProductInsert>;

export interface ProductWithRelations extends Product {
    category?: Category;
    variants?: ProductVariant[];
    images?: ProductImage[];
}

// ── Product Variants ──
export interface ProductVariant {
    id: string;
    product_id: string;
    label: string;
    price: number;
    original_price: number | null;
    stock_qty: number;
    is_default: boolean;
    sku: string | null;
    created_at: string;
}

export type ProductVariantInsert = Omit<ProductVariant, 'id' | 'created_at'>;
export type ProductVariantUpdate = Partial<Omit<ProductVariantInsert, 'product_id'>>;

// ── Product Images ──
export interface ProductImage {
    id: string;
    product_id: string;
    image_url: string;
    display_order: number;
    created_at: string;
}

export type ProductImageInsert = Omit<ProductImage, 'id' | 'created_at'>;

// ── Banners ──
export interface Banner {
    id: string;
    title: string | null;
    subtitle: string | null;
    image_url: string;
    image_url_mobile: string | null;
    cta_text: string | null;
    cta_link: string | null;
    display_order: number;
    is_active: boolean;
    page: 'home' | 'category' | 'shop';
    created_at: string;
}

export type BannerInsert = Omit<Banner, 'id' | 'created_at'>;
export type BannerUpdate = Partial<BannerInsert>;

// ── Testimonials ──
export interface Testimonial {
    id: string;
    customer_name: string;
    location: string | null;
    rating: number;
    message: string;
    avatar_url: string | null;
    is_active: boolean;
    display_order: number;
    created_at: string;
}

export type TestimonialInsert = Omit<Testimonial, 'id' | 'created_at'>;
export type TestimonialUpdate = Partial<TestimonialInsert>;

// ── Site Settings ──
export interface SiteSetting {
    id: string;
    key: string;
    value: string;
    type: 'text' | 'image' | 'link' | 'color' | 'json';
    created_at: string;
    updated_at: string;
}

export type SiteSettingUpsert = Omit<SiteSetting, 'id' | 'created_at' | 'updated_at'>;

// ── WhatsApp Config ──
export interface WhatsAppConfig {
    id: string;
    phone_number: string;
    group_link: string | null;
    floating_button_enabled: boolean;
    order_message_template: string;
    welcome_message?: string;
    cta_heading?: string;
    cta_subheading?: string;
    cta_button_text?: string;
    group_member_count?: string;
    group_welcome_message?: string;
    updated_at: string;
}

export type WhatsAppConfigUpdate = Partial<Omit<WhatsAppConfig, 'id' | 'updated_at'>>;

// ── Orders ──
export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipping' | 'delivered' | 'cancelled';

export interface Order {
    id: string;
    order_number: string;
    customer_name: string;
    customer_phone: string;
    customer_email: string | null;
    product_id: string | null;
    variant_id: string | null;
    quantity: number;
    total_amount: number;
    status: OrderStatus;
    notes: string | null;
    delivery_address: string | null;
    created_at: string;
    updated_at: string;
}

export type OrderInsert = Omit<Order, 'id' | 'created_at' | 'updated_at'>;
export type OrderUpdate = Partial<OrderInsert>;

export interface OrderWithRelations extends Order {
    product?: Product;
    variant?: ProductVariant;
}

// ── Audit Log ──
export interface AuditLog {
    id: string;
    user_id: string | null;
    action: 'create' | 'update' | 'delete';
    entity_type: string;
    entity_id: string | null;
    old_data: Record<string, unknown> | null;
    new_data: Record<string, unknown> | null;
    ip_address: string | null;
    user_agent: string | null;
    created_at: string;
}

// ═══════════════════════════════════════════════════
// Dynamic CMS Types
// ═══════════════════════════════════════════════════

// ── Site Config ──
export interface SiteConfigRow {
    id: string;
    key: string;
    value: string;
    value_type: 'text' | 'url' | 'email' | 'phone' | 'json' | 'number' | 'boolean' | 'color';
    group_name: string;
    label: string;
    description: string;
    display_order: number;
    is_required: boolean;
    created_at: string;
    updated_at: string;
    version: number;
    is_deleted: boolean;
}

// ── Hero Sections ──
export interface HeroSection {
    id: string;
    title: string;
    subtitle: string;
    tagline: string;
    quote: string;
    bg_image_url: string;
    bg_image_alt: string;
    logo_url: string | null;
    cta_primary_text: string;
    cta_primary_link: string;
    cta_primary_style: 'primary' | 'secondary' | 'outline' | 'ghost';
    cta_secondary_text: string;
    cta_secondary_link: string;
    cta_secondary_style: 'primary' | 'secondary' | 'outline' | 'ghost';
    position: 'home' | 'shop' | 'category' | 'campaign';
    is_active: boolean;
    display_order: number;
    starts_at: string | null;
    ends_at: string | null;
    created_at: string;
    updated_at: string;
    version: number;
    is_deleted: boolean;
}

export type HeroSectionInsert = Omit<HeroSection, 'id' | 'created_at' | 'updated_at' | 'version' | 'is_deleted'>;
export type HeroSectionUpdate = Partial<HeroSectionInsert>;

// ── Process Steps ──
export interface ProcessStep {
    id: string;
    section_id: string;
    step_number: string;
    title: string;
    description: string;
    image_url: string | null;
    image_alt: string;
    icon: string;
    accent_color: string;
    stat_value: string | null;
    stat_label: string | null;
    display_order: number;
    is_active: boolean;
    created_at: string;
    updated_at: string;
    version: number;
    is_deleted: boolean;
}

export type ProcessStepInsert = Omit<ProcessStep, 'id' | 'created_at' | 'updated_at' | 'version' | 'is_deleted'>;
export type ProcessStepUpdate = Partial<ProcessStepInsert>;

// ── Page Sections ──
export interface PageSection {
    id: string;
    section_key: string;
    title: string;
    subtitle: string;
    label: string;
    config: Record<string, unknown>;
    bg_image_url: string | null;
    bg_image_alt: string;
    is_active: boolean;
    display_order: number;
    created_at: string;
    updated_at: string;
    version: number;
    is_deleted: boolean;
}

export type PageSectionUpdate = Partial<Omit<PageSection, 'id' | 'section_key' | 'created_at' | 'updated_at' | 'version' | 'is_deleted'>>;

// ── Extended WhatsApp Config ──
export interface WhatsAppConfigExtended extends WhatsAppConfig {
    welcome_message: string;
    cta_heading: string;
    cta_subheading: string;
    cta_button_text: string;
    group_member_count: string;
    group_welcome_message: string;
}

// ── Consumer Init Response ──
export interface ConsumerInitData {
    config: Record<string, Record<string, string | string[]>>;
    hero: HeroSection | null;
    whatsapp: WhatsAppConfigExtended | null;
    categories: Category[];
}
