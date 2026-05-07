'use client';

import { createContext, useContext, type ReactNode } from 'react';

// ═══════════════════════════════════════════════════
// Site Config Types
// ═══════════════════════════════════════════════════

export interface BrandConfig {
    brand_name: string;
    tagline: string;
    logo_url: string;
    footer_tagline: string;
    copyright_text: string;
}

export interface SeoConfig {
    seo_title: string;
    seo_description: string;
    seo_keywords: string[];
    og_image_url: string;
}

export interface ContactConfig {
    contact_phone: string;
    contact_phone_display: string;
    contact_email: string;
    contact_address: string;
}

export interface SocialConfig {
    social_whatsapp: string;
    social_instagram: string;
    social_facebook: string;
    social_youtube: string;
}

export interface FooterConfig {
    footer_company_links: { label: string; href: string }[];
    footer_description: string;
}

export interface NavigationConfig {
    nav_story_links: { href: string; label: string; icon: string }[];
    nav_quality_links: { href: string; label: string; icon: string }[];
}

export interface HeaderConfig {
    show_products_menu: boolean;
    show_story_menu: boolean;
    show_quality_menu: boolean;
    show_contact_link: boolean;
    show_language_switcher: boolean;
    show_theme_toggle: boolean;
    contact_link_href: string;
}

export interface SiteConfig {
    brand: BrandConfig;
    seo: SeoConfig;
    contact: ContactConfig;
    social: SocialConfig;
    footer: FooterConfig;
    navigation: NavigationConfig;
    header: HeaderConfig;
}

export interface WhatsAppConfig {
    phone_number: string;
    floating_button_enabled: boolean;
    order_message_template: string;
    welcome_message: string;
    cta_heading: string;
    cta_subheading: string;
    cta_button_text: string;
    group_member_count: string;
    group_welcome_message: string;
}

export interface CategoryItem {
    id: string;
    name: string;
    slug: string;
    icon: string;
    display_order: number;
}

export interface HeroData {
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
    cta_primary_style: string;
    cta_secondary_text: string;
    cta_secondary_link: string;
    cta_secondary_style: string;
}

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
}

export interface PageSection {
    section_key: string;
    title: string;
    subtitle: string;
    label: string;
    config: Record<string, unknown>;
    bg_image_url: string | null;
    bg_image_alt: string;
}

export interface FeaturedProduct {
    id: string;
    name: string;
    slug: string;
    description: string;
    thumbnail_url: string | null;
    variants: Array<{
        id: string;
        label: string;
        price: number;
        original_price: number | null;
        stock_qty: number;
        is_default: boolean;
    }>;
}

export interface SiteConfigContextType {
    config: SiteConfig;
    whatsapp: WhatsAppConfig;
    categories: CategoryItem[];
    hero: HeroData | null;
    featured_products: FeaturedProduct[];
    process_steps: ProcessStep[];
    testimonials: unknown[];
    sections: Record<string, PageSection>;
}

// ═══════════════════════════════════════════════════
// Context
// ═══════════════════════════════════════════════════

const SiteConfigContext = createContext<SiteConfigContextType | null>(null);

export function SiteConfigProvider({
    children,
    initialData,
}: {
    children: ReactNode;
    initialData: SiteConfigContextType;
}) {
    return (
        <SiteConfigContext.Provider value={initialData}>
            {children}
        </SiteConfigContext.Provider>
    );
}

export function useSiteConfig(): SiteConfigContextType {
    const ctx = useContext(SiteConfigContext);
    if (!ctx) {
        throw new Error('useSiteConfig must be used within SiteConfigProvider');
    }
    return ctx;
}
