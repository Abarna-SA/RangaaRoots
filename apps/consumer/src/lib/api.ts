import type { Category, ProductWithRelations, ApiResponse } from '@rangaa/shared';
import type { SiteConfigContextType } from '@/components/providers/SiteConfigProvider';
import { FALLBACK_SITE_DATA, FALLBACK_STORY_STEPS, FALLBACK_QUALITY_STEPS } from './defaults';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8787';

function configBoolean(value: unknown, fallback: boolean): boolean {
    if (typeof value === 'boolean') return value;
    if (typeof value === 'string') {
        if (value.toLowerCase() === 'true') return true;
        if (value.toLowerCase() === 'false') return false;
    }
    return fallback;
}

/**
 * Helper to handle fetch responses and typed return values
 */
async function fetchAPI<T>(path: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
    const url = `${API_URL}${path}`;
    
    const defaultOptions: RequestInit = {
        next: { revalidate: 5 },
        ...options,
    };

    try {
        const response = await fetch(url, defaultOptions);
        const data = await response.json();
        return data;
    } catch (error) {
        // In local dev the backend (wrangler) may still be starting — suppress the
        // full AggregateError dump and just print a short one-liner.
        const isConnRefused =
            error instanceof TypeError &&
            (error as { cause?: { code?: string } }).cause?.code === 'ECONNREFUSED';
        if (isConnRefused && process.env.NODE_ENV !== 'production') {
            console.warn(`[API] Backend not ready yet — ${path} (using fallback data)`);
        } else {
            console.error(`[API] Fetch error [${path}]:`, error);
        }
        return { success: false, data: null as T, message: 'Network Error' };
    }
}

// ═══════════════════════════════════════════════════
// Product & Category APIs (existing)
// ═══════════════════════════════════════════════════

/**
 * Fetch all categories
 */
export async function getCategories(activeOnly = true): Promise<Category[]> {
    const res = await fetchAPI<Category[]>(`/api/v1/categories?active=${activeOnly}`);
    return res.success && res.data ? res.data : [];
}

/**
 * Fetch a paginated list of products with optional filters
 */
export async function getProducts(params?: {
    page?: number;
    limit?: number;
    category?: string;
    search?: string;
    featured?: boolean;
    sort_by?: string;
    sort_order?: 'asc' | 'desc';
}): Promise<{ products: ProductWithRelations[]; total: number }> {
    const query = new URLSearchParams();
    if (params?.page) query.append('page', params.page.toString());
    if (params?.limit) query.append('limit', params.limit.toString());
    if (params?.category) query.append('category', params.category);
    if (params?.search) query.append('search', params.search);
    if (params?.featured !== undefined) query.append('featured', params.featured.toString());
    if (params?.sort_by) query.append('sort_by', params.sort_by);
    if (params?.sort_order) query.append('sort_order', params.sort_order);

    const queryString = query.toString() ? `?${query.toString()}` : '';
    const res = await fetchAPI<ProductWithRelations[]>(`/api/v1/products${queryString}`);
    
    type ExpectedRes = ApiResponse<ProductWithRelations[]> & { pagination?: { total: number } };
    const parsedRes = res as ExpectedRes;

    return {
        products: parsedRes.success && parsedRes.data ? parsedRes.data : [],
        total: parsedRes.pagination?.total || 0,
    };
}

/**
 * Fetch a single product by ID or Slug
 */
export async function getProductByIdOrSlug(idOrSlug: string): Promise<ProductWithRelations | null> {
    const res = await fetchAPI<ProductWithRelations>(`/api/v1/products/${idOrSlug}`);
    return res.success && res.data ? res.data : null;
}

// ═══════════════════════════════════════════════════
// CMS APIs (new — Dynamic Content)
// ═══════════════════════════════════════════════════

/**
 * Fetch site config, hero, whatsapp, and categories in one call.
 * Uses ISR with 5 min revalidation. Falls back to hardcoded defaults on failure.
 */
export async function getSiteInit(): Promise<SiteConfigContextType> {
    try {
        const res = await fetch(`${API_URL}/api/v1/consumer/init`, {
            next: { revalidate: 300 },  // ISR: revalidate every 5 minutes
        });

        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        if (!json.success || !json.data) throw new Error('Invalid response');

        const data = json.data;

        return {
            config: {
                brand: {
                    brand_name:     data.config?.brand?.brand_name     || FALLBACK_SITE_DATA.config.brand.brand_name,
                    tagline:        data.config?.brand?.tagline         || FALLBACK_SITE_DATA.config.brand.tagline,
                    logo_url:       data.config?.brand?.logo_url        || FALLBACK_SITE_DATA.config.brand.logo_url,
                    footer_tagline: data.config?.brand?.footer_tagline  || FALLBACK_SITE_DATA.config.brand.footer_tagline,
                    copyright_text: data.config?.brand?.copyright_text  || FALLBACK_SITE_DATA.config.brand.copyright_text,
                },
                seo: {
                    seo_title:       data.config?.seo?.seo_title        || FALLBACK_SITE_DATA.config.seo.seo_title,
                    seo_description: data.config?.seo?.seo_description  || FALLBACK_SITE_DATA.config.seo.seo_description,
                    seo_keywords:    data.config?.seo?.seo_keywords     || FALLBACK_SITE_DATA.config.seo.seo_keywords,
                    og_image_url:    data.config?.seo?.og_image_url     || FALLBACK_SITE_DATA.config.seo.og_image_url,
                },
                contact: {
                    contact_phone:         data.config?.contact?.contact_phone         || FALLBACK_SITE_DATA.config.contact.contact_phone,
                    contact_phone_display: data.config?.contact?.contact_phone_display || FALLBACK_SITE_DATA.config.contact.contact_phone_display,
                    contact_email:         data.config?.contact?.contact_email         || FALLBACK_SITE_DATA.config.contact.contact_email,
                    contact_address:       data.config?.contact?.contact_address       || FALLBACK_SITE_DATA.config.contact.contact_address,
                },
                social: {
                    social_whatsapp:  data.config?.social?.social_whatsapp  || FALLBACK_SITE_DATA.config.social.social_whatsapp,
                    social_instagram: data.config?.social?.social_instagram ?? '',
                    social_facebook:  data.config?.social?.social_facebook  ?? '',
                    social_youtube:   data.config?.social?.social_youtube   ?? '',
                },
                footer: {
                    footer_company_links: data.config?.footer?.footer_company_links || FALLBACK_SITE_DATA.config.footer.footer_company_links,
                    footer_description:   data.config?.footer?.footer_description   || FALLBACK_SITE_DATA.config.footer.footer_description,
                },
                navigation: {
                    nav_story_links:   data.config?.navigation?.nav_story_links   || FALLBACK_SITE_DATA.config.navigation.nav_story_links,
                    nav_quality_links: data.config?.navigation?.nav_quality_links || FALLBACK_SITE_DATA.config.navigation.nav_quality_links,
                },
                header: {
                    show_products_menu:     configBoolean(data.config?.header?.show_products_menu, FALLBACK_SITE_DATA.config.header.show_products_menu),
                    show_story_menu:        configBoolean(data.config?.header?.show_story_menu, FALLBACK_SITE_DATA.config.header.show_story_menu),
                    show_quality_menu:      configBoolean(data.config?.header?.show_quality_menu, FALLBACK_SITE_DATA.config.header.show_quality_menu),
                    show_contact_link:      configBoolean(data.config?.header?.show_contact_link, FALLBACK_SITE_DATA.config.header.show_contact_link),
                    show_language_switcher: configBoolean(data.config?.header?.show_language_switcher, FALLBACK_SITE_DATA.config.header.show_language_switcher),
                    show_theme_toggle:      configBoolean(data.config?.header?.show_theme_toggle, FALLBACK_SITE_DATA.config.header.show_theme_toggle),
                    contact_link_href:      data.config?.header?.contact_link_href || FALLBACK_SITE_DATA.config.header.contact_link_href,
                },
            },
            whatsapp: {
                phone_number:           data.whatsapp?.phone_number            || FALLBACK_SITE_DATA.whatsapp.phone_number,
                floating_button_enabled: data.whatsapp?.floating_button_enabled ?? true,
                order_message_template: data.whatsapp?.order_message_template   || FALLBACK_SITE_DATA.whatsapp.order_message_template,
                welcome_message:        data.whatsapp?.welcome_message          || FALLBACK_SITE_DATA.whatsapp.welcome_message,
                cta_heading:            data.whatsapp?.cta_heading              || FALLBACK_SITE_DATA.whatsapp.cta_heading,
                cta_subheading:         data.whatsapp?.cta_subheading           || FALLBACK_SITE_DATA.whatsapp.cta_subheading,
                cta_button_text:        data.whatsapp?.cta_button_text          || FALLBACK_SITE_DATA.whatsapp.cta_button_text,
                group_member_count:     data.whatsapp?.group_member_count       || FALLBACK_SITE_DATA.whatsapp.group_member_count,
                group_welcome_message:  data.whatsapp?.group_welcome_message    || FALLBACK_SITE_DATA.whatsapp.group_welcome_message,
            },
            categories:        data.categories        || [],
            hero:              data.hero              || FALLBACK_SITE_DATA.hero,
            // New fields from upgraded /consumer/init
            featured_products: data.featured_products || [],
            process_steps:     data.process_steps     || [],
            testimonials:      data.testimonials      || [],
            sections:          data.sections          || {},
        };
    } catch (error) {
        console.error('Failed to fetch site init, using fallbacks:', error);
        return {
            ...FALLBACK_SITE_DATA,
            featured_products: [],
            process_steps:     [],
            testimonials:      [],
            sections:          {},
        };
    }
}

/**
 * Fetch process steps for a given section (e.g., 'soil_to_soul', 'quality_promise')
 */
export async function getProcessSteps(sectionId: string) {
    try {
        const res = await fetch(`${API_URL}/api/v1/process-steps/${sectionId}`, {
            next: { revalidate: 5 },
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        if (json.success && json.data?.length > 0) return json.data;
    } catch (error) {
        console.error(`Failed to fetch process steps [${sectionId}]:`, error);
    }
    // Fallback
    return sectionId === 'soil_to_soul' ? FALLBACK_STORY_STEPS : FALLBACK_QUALITY_STEPS;
}

/**
 * Fetch a page section by key (e.g., 'heritage_block', 'why_choose_us')
 */
export async function getPageSection(sectionKey: string) {
    try {
        const res = await fetch(`${API_URL}/api/v1/sections/${sectionKey}`, {
            next: { revalidate: 5 },
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        if (json.success && json.data) return json.data;
    } catch (error) {
        console.error(`Failed to fetch section [${sectionKey}]:`, error);
    }
    return null;
}

/**
 * Fetch active testimonials
 */
export async function getTestimonials() {
    try {
        const res = await fetch(`${API_URL}/api/v1/testimonials`, {
            next: { revalidate: 5 },
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        if (json.success && json.data) return json.data;
    } catch (error) {
        console.error('Failed to fetch testimonials:', error);
    }
    return [];
}
