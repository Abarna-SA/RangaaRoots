import { z } from 'zod';

export const createProductSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters').max(200),
    slug: z.string().regex(/^[a-z0-9-]+$/, 'Slug must be lowercase with hyphens only').optional(),
    description: z.string().max(5000).nullable().optional(),
    category_id: z.string().uuid('Invalid category'),
    thumbnail_url: z.string().url().nullable().optional(),
    is_active: z.boolean().default(true),
    is_featured: z.boolean().default(false),
    badge: z.enum(['bestseller', 'new', 'organic']).nullable().optional(),
    rating: z.number().min(0).max(5).default(0),
    review_count: z.number().int().min(0).default(0),
    features: z.array(z.string()).default([]),
    display_order: z.number().int().default(0),
});

export const updateProductSchema = createProductSchema.partial();

export const createVariantSchema = z.object({
    product_id: z.string().uuid(),
    label: z.string().min(1, 'Label is required').max(100),
    price: z.number().positive('Price must be positive'),
    original_price: z.number().positive().nullable().optional(),
    stock_qty: z.number().int().min(0).default(0),
    is_default: z.boolean().default(false),
    sku: z.string().max(50).nullable().optional(),
});

export const updateVariantSchema = createVariantSchema.omit({ product_id: true }).partial();

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type CreateVariantInput = z.infer<typeof createVariantSchema>;
export type UpdateVariantInput = z.infer<typeof updateVariantSchema>;
