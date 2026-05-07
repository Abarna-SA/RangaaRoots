import type { SiteConfigContextType } from '@/components/providers/SiteConfigProvider';

/**
 * Fallback defaults — used when the API is completely unreachable.
 * These match the current hardcoded values so the consumer app
 * renders identically even if the backend is down.
 */
export const FALLBACK_SITE_DATA: SiteConfigContextType = {
    config: {
        brand: {
            brand_name: 'Rangaa Roots',
            tagline: 'Tradition you can taste, Purity you can trust.',
            logo_url: '/App_Logo/app_icon.png',
            footer_tagline: 'Rooted in tradition. Growing with trust.',
            copyright_text: '© {year} Rangaa Roots. All rights reserved.',
        },
        seo: {
            seo_title: 'Rangaa Roots | 100% Pure Natural Products Store',
            seo_description: 'Tradition you can taste, Purity you can trust. Discover authentic organic products from Tamil Nadu\'s fertile lands - Rice, Millets, Ghee, Oils & more.',
            seo_keywords: ['organic', 'natural', 'Tamil Nadu', 'rice', 'millets', 'ghee', 'pure', 'traditional', 'farmers', 'Rangaa Roots'],
            og_image_url: '/App_Logo/app_icon.png',
        },
        contact: {
            contact_phone: '+918610787151',
            contact_phone_display: '+91 86107 87151',
            contact_email: 'rangaanaturals@gmail.com',
            contact_address: 'Trichy, Tamil Nadu, India',
        },
        social: {
            social_whatsapp: 'https://wa.me/918610787151',
            social_instagram: '',
            social_facebook: '',
            social_youtube: '',
        },
        footer: {
            footer_company_links: [
                { label: 'Our Story', href: '#story' },
                { label: 'Quality', href: '#quality' },
                { label: 'Shop All', href: '/shop' },
            ],
            footer_description: 'Tradition you can taste, Purity you can trust. Authentic organic products from Tamil Nadu\'s fertile lands.',
        },
        navigation: {
            nav_story_links: [
                { href: '#story', label: 'Our Journey', icon: '📜' },
                { href: '#heritage', label: 'Heritage', icon: '🏛️' },
                { href: '#whyus', label: 'Why Rangaa', icon: '✨' },
            ],
            nav_quality_links: [
                { href: '#quality', label: 'Quality Promise', icon: '🛡️' },
                { href: '#bestsellers', label: 'Bestsellers', icon: '⭐' },
                { href: '#testimonials', label: 'Reviews', icon: '💬' },
            ],
        },
        header: {
            show_products_menu: true,
            show_story_menu: true,
            show_quality_menu: true,
            show_contact_link: true,
            show_language_switcher: true,
            show_theme_toggle: true,
            contact_link_href: '#community',
        },
    },
    whatsapp: {
        phone_number: '918610787151',
        floating_button_enabled: true,
        order_message_template: 'Hi, I want to order {product} - {variant} from Rangaa Roots',
        welcome_message: "Hi! I'm interested in Rangaa Roots products.",
        cta_heading: 'Have questions?',
        cta_subheading: 'Talk to us on WhatsApp',
        cta_button_text: 'Get in Touch',
        group_member_count: '2,500+',
        group_welcome_message: 'Hi! I want to join the Rangaa Roots community',
    },
    categories: [],
    hero: {
        id: 'fallback',
        title: 'Tradition You Can Taste',
        subtitle: 'Purity You Can Trust',
        tagline: "Nature's finest, harvested with love from Tamil Nadu's fertile lands",
        quote: 'From our farms to your family — pure, organic, timeless',
        bg_image_url: '/images/farmland-bg.png',
        bg_image_alt: 'Lush green paddy fields in Tamil Nadu',
        logo_url: null,
        cta_primary_text: 'Shop Now',
        cta_primary_link: '#products',
        cta_primary_style: 'primary',
        cta_secondary_text: 'Our Story',
        cta_secondary_link: '#story',
        cta_secondary_style: 'secondary',
    },
    // New fields — populated by /consumer/init on live, empty on fallback
    featured_products: [],
    process_steps:     [],
    testimonials:      [],
    sections:          {},
};

/**
 * Fallback data for process steps — "From Soil to Soul"
 */
export const FALLBACK_STORY_STEPS = [
    {
        id: 'f1', section_id: 'soil_to_soul', step_number: '01',
        title: 'Ancient Land, Living Soil',
        description: 'Our farmers follow time-tested methods passed down through generations. No tractors, no chemicals — just the ancient bond between farmer, ox, and earth.',
        image_url: '/images/farmaer+ox-ploughing.png', image_alt: 'Farmer ploughing land with oxen in Tamil Nadu',
        icon: '🌿', accent_color: 'from-emerald-600 to-green-800',
        stat_value: null, stat_label: null, display_order: 0, is_active: true,
    },
    {
        id: 'f2', section_id: 'soil_to_soul', step_number: '02',
        title: 'Sacred Cattle, Pure Heritage',
        description: "Our native breeds roam freely on organic pastures. Their well-being is our priority — no hormones, no artificial feeds, just nature's way.",
        image_url: '/images/clam-cow.png', image_alt: 'Native Indian cow in green farmland',
        icon: '🐄', accent_color: 'from-amber-600 to-orange-800',
        stat_value: null, stat_label: null, display_order: 1, is_active: true,
    },
    {
        id: 'f3', section_id: 'soil_to_soul', step_number: '03',
        title: 'Nurtured by Nature',
        description: 'Every grain and seed grows in mineral-rich soil, nourished by monsoon rains and traditional irrigation. Zero pesticides, zero compromise.',
        image_url: '/images/close-up-crops.png', image_alt: 'Close-up of healthy paddy crops with morning dew',
        icon: '🌱', accent_color: 'from-lime-600 to-emerald-800',
        stat_value: null, stat_label: null, display_order: 2, is_active: true,
    },
    {
        id: 'f4', section_id: 'soil_to_soul', step_number: '04',
        title: 'Strength in Heritage',
        description: 'Our products carry the strength of Tamil culture — from Jallikattu bulls to temple traditions. Every purchase supports this living heritage.',
        image_url: '/images/jallikattu-bull-cow.png', image_alt: 'Powerful Jallikattu bull representing Tamil heritage',
        icon: '🐂', accent_color: 'from-red-700 to-amber-900',
        stat_value: null, stat_label: null, display_order: 3, is_active: true,
    },
];

/**
 * Fallback data for quality promise steps
 */
export const FALLBACK_QUALITY_STEPS = [
    { id: 'q1', section_id: 'quality_promise', step_number: '01', title: 'Ethical Sourcing', description: 'Direct partnerships with 100+ small-scale organic farmers across Tamil Nadu. Fair prices, fair practices.', image_url: null, image_alt: '', icon: '🌱', accent_color: 'from-emerald-500 to-green-600', stat_value: '100+', stat_label: 'Farmers', display_order: 0, is_active: true },
    { id: 'q2', section_id: 'quality_promise', step_number: '02', title: 'Quality Control', description: 'Every batch undergoes rigorous lab testing. FSSAI certified, pesticide-free, and heavy-metal tested.', image_url: null, image_alt: '', icon: '🔬', accent_color: 'from-blue-500 to-indigo-600', stat_value: 'Every', stat_label: 'Batch', display_order: 1, is_active: true },
    { id: 'q3', section_id: 'quality_promise', step_number: '03', title: 'Sustainability', description: 'Eco-friendly packaging, zero-waste processing, and carbon-conscious logistics.', image_url: null, image_alt: '', icon: '♻️', accent_color: 'from-teal-500 to-cyan-600', stat_value: 'Zero', stat_label: 'Waste', display_order: 2, is_active: true },
    { id: 'q4', section_id: 'quality_promise', step_number: '04', title: 'Continuous Improvement', description: 'We listen, learn, and evolve. Your feedback shapes our future products and processes.', image_url: null, image_alt: '', icon: '📈', accent_color: 'from-amber-500 to-orange-600', stat_value: '5+', stat_label: 'Years', display_order: 3, is_active: true },
];
