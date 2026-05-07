import { z } from 'zod';

// ═══════════════════════════════════════════════════
// Dynamic CMS Validators
// ═══════════════════════════════════════════════════

// ── Site Config ──
export const updateSiteConfigSchema = z.object({
    updates: z.array(z.object({
        key: z.string().min(1).max(100),
        value: z.string().max(5000),
    })).min(1).max(50),
});

// ── Hero Sections ──
export const createHeroSchema = z.object({
    title: z.string().min(1).max(200),
    subtitle: z.string().max(200).default(''),
    tagline: z.string().max(500).default(''),
    quote: z.string().max(500).default(''),
    bg_image_url: z.string().min(1).max(500),
    bg_image_alt: z.string().max(300).default(''),
    logo_url: z.string().max(500).nullable().default(null),
    cta_primary_text: z.string().max(50).default('Shop Now'),
    cta_primary_link: z.string().max(200).default('#products'),
    cta_primary_style: z.enum(['primary', 'secondary', 'outline', 'ghost']).default('primary'),
    cta_secondary_text: z.string().max(50).default(''),
    cta_secondary_link: z.string().max(200).default(''),
    cta_secondary_style: z.enum(['primary', 'secondary', 'outline', 'ghost']).default('secondary'),
    position: z.enum(['home', 'shop', 'category', 'campaign']).default('home'),
    is_active: z.boolean().default(true),
    starts_at: z.string().datetime().nullable().default(null),
    ends_at: z.string().datetime().nullable().default(null),
});

export const updateHeroSchema = createHeroSchema.partial();

// ── Process Steps ──
export const createProcessStepSchema = z.object({
    section_id: z.string().min(1).max(50),
    step_number: z.string().max(5).default('01'),
    title: z.string().min(1).max(200),
    description: z.string().max(2000).default(''),
    image_url: z.string().max(500).nullable().default(null),
    image_alt: z.string().max(300).default(''),
    icon: z.string().max(10).default('🌿'),
    accent_color: z.string().max(100).default('from-emerald-600 to-green-800'),
    stat_value: z.string().max(20).nullable().default(null),
    stat_label: z.string().max(50).nullable().default(null),
    is_active: z.boolean().default(true),
});

export const updateProcessStepSchema = createProcessStepSchema.partial();

export const reorderStepsSchema = z.object({
    section_id: z.string().min(1),
    ordered_ids: z.array(z.string().uuid()).min(1),
});

// ── Page Sections ──
export const updatePageSectionSchema = z.object({
    title: z.string().max(200).optional(),
    subtitle: z.string().max(500).optional(),
    label: z.string().max(100).optional(),
    bg_image_url: z.string().max(500).nullable().optional(),
    bg_image_alt: z.string().max(300).optional(),
    config: z.record(z.any()).optional(),
    is_active: z.boolean().optional(),
});

// ── Extended WhatsApp Config ──
export const updateWhatsAppExtendedSchema = z.object({
    phone_number: z.string().min(10).max(20).optional(),
    group_link: z.string().url().nullable().optional(),
    floating_button_enabled: z.boolean().optional(),
    order_message_template: z.string().max(1000).optional(),
    welcome_message: z.string().max(500).optional(),
    cta_heading: z.string().max(100).optional(),
    cta_subheading: z.string().max(200).optional(),
    cta_button_text: z.string().max(50).optional(),
    group_member_count: z.string().max(20).optional(),
    group_welcome_message: z.string().max(500).optional(),
});

// ── Extended Testimonials ──
export const createTestimonialExtendedSchema = z.object({
    customer_name: z.string().min(2).max(100),
    location: z.string().max(200).nullable().optional(),
    rating: z.number().int().min(1).max(5),
    message: z.string().min(10).max(2000),
    avatar_url: z.string().url().nullable().optional(),
    product_tag: z.string().max(100).default(''),
    initials: z.string().max(5).default(''),
    avatar_color: z.string().max(100).default('from-emerald-500 to-green-600'),
    is_verified: z.boolean().default(false),
    is_active: z.boolean().default(true),
    display_order: z.number().int().default(0),
});

export const updateTestimonialExtendedSchema = createTestimonialExtendedSchema.partial();

// Export types
export type UpdateSiteConfigInput = z.infer<typeof updateSiteConfigSchema>;
export type CreateHeroInput = z.infer<typeof createHeroSchema>;
export type UpdateHeroInput = z.infer<typeof updateHeroSchema>;
export type CreateProcessStepInput = z.infer<typeof createProcessStepSchema>;
export type UpdateProcessStepInput = z.infer<typeof updateProcessStepSchema>;
export type ReorderStepsInput = z.infer<typeof reorderStepsSchema>;
export type UpdatePageSectionInput = z.infer<typeof updatePageSectionSchema>;
export type UpdateWhatsAppExtendedInput = z.infer<typeof updateWhatsAppExtendedSchema>;
export type CreateTestimonialExtendedInput = z.infer<typeof createTestimonialExtendedSchema>;
export type UpdateTestimonialExtendedInput = z.infer<typeof updateTestimonialExtendedSchema>;
