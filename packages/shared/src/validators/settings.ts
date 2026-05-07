import { z } from 'zod';

// ── Site Settings ──
export const upsertSettingSchema = z.object({
    key: z.string().min(1).max(100),
    value: z.string(),
    type: z.enum(['text', 'image', 'link', 'color', 'json']).default('text'),
});

// ── Banners ──
export const createBannerSchema = z.object({
    title: z.string().max(200).nullable().optional(),
    subtitle: z.string().max(500).nullable().optional(),
    image_url: z.string().url('Image URL is required'),
    image_url_mobile: z.string().url().nullable().optional(),
    cta_text: z.string().max(100).nullable().optional(),
    cta_link: z.string().max(500).nullable().optional(),
    display_order: z.number().int().default(0),
    is_active: z.boolean().default(true),
    page: z.enum(['home', 'category', 'shop']).default('home'),
});

export const updateBannerSchema = createBannerSchema.partial();

// ── Testimonials ──
export const createTestimonialSchema = z.object({
    customer_name: z.string().min(2).max(100),
    location: z.string().max(200).nullable().optional(),
    rating: z.number().int().min(1).max(5),
    message: z.string().min(10, 'Message must be at least 10 characters').max(2000),
    avatar_url: z.string().url().nullable().optional(),
    is_active: z.boolean().default(true),
    display_order: z.number().int().default(0),
});

export const updateTestimonialSchema = createTestimonialSchema.partial();

// ── WhatsApp Config ──
export const updateWhatsAppSchema = z.object({
    phone_number: z.string().min(10).max(20).optional(),
    group_link: z.string().url().nullable().optional(),
    floating_button_enabled: z.boolean().optional(),
    order_message_template: z.string().max(1000).optional(),
});

// ── Orders ──
export const createOrderSchema = z.object({
    order_number: z.string().min(1),
    customer_name: z.string().min(2).max(200),
    customer_phone: z.string().min(10).max(20),
    customer_email: z.string().email().nullable().optional(),
    product_id: z.string().uuid().nullable().optional(),
    variant_id: z.string().uuid().nullable().optional(),
    quantity: z.number().int().min(1).default(1),
    total_amount: z.number().positive(),
    status: z.enum(['pending', 'confirmed', 'processing', 'shipping', 'delivered', 'cancelled']).default('pending'),
    notes: z.string().max(2000).nullable().optional(),
    delivery_address: z.string().max(1000).nullable().optional(),
});

export const updateOrderSchema = createOrderSchema.partial();

// Export types
export type UpsertSettingInput = z.infer<typeof upsertSettingSchema>;
export type CreateBannerInput = z.infer<typeof createBannerSchema>;
export type UpdateBannerInput = z.infer<typeof updateBannerSchema>;
export type CreateTestimonialInput = z.infer<typeof createTestimonialSchema>;
export type UpdateTestimonialInput = z.infer<typeof updateTestimonialSchema>;
export type UpdateWhatsAppInput = z.infer<typeof updateWhatsAppSchema>;
export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type UpdateOrderInput = z.infer<typeof updateOrderSchema>;
