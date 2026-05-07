import { z } from 'zod';

export const createCategorySchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters').max(100),
    slug: z.string().regex(/^[a-z0-9-]+$/, 'Slug must be lowercase with hyphens only').optional(),
    description: z.string().max(1000).nullable().optional(),
    icon: z.string().max(10).nullable().optional(),
    image_url: z.string().url().nullable().optional(),
    color_class: z.string().max(100).nullable().optional(),
    display_order: z.number().int().default(0),
    is_active: z.boolean().default(true),
});

export const updateCategorySchema = createCategorySchema.partial();

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
