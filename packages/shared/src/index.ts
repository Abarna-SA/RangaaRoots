// ═══════════════════════════════════════════════════
// @rangaa/shared — Main Entry Point
// ═══════════════════════════════════════════════════

// Types
export type {
    Category, CategoryInsert, CategoryUpdate,
    Product, ProductInsert, ProductUpdate, ProductWithRelations,
    ProductVariant, ProductVariantInsert, ProductVariantUpdate,
    ProductImage, ProductImageInsert,
    Banner, BannerInsert, BannerUpdate,
    Testimonial, TestimonialInsert, TestimonialUpdate,
    SiteSetting, SiteSettingUpsert,
    WhatsAppConfig, WhatsAppConfigUpdate,
    Order, OrderInsert, OrderUpdate, OrderWithRelations, OrderStatus,
    AuditLog,
    // CMS Types
    SiteConfigRow,
    HeroSection, HeroSectionInsert, HeroSectionUpdate,
    ProcessStep, ProcessStepInsert, ProcessStepUpdate,
    PageSection, PageSectionUpdate,
    WhatsAppConfigExtended,
    ConsumerInitData,
} from './types/database';

export type {
    ApiResponse, ApiErrorResponse,
    PaginationParams, PaginatedResponse,
    LoginRequest, LoginResponse, AuthUser,
    UploadResponse, ReorderRequest,
} from './types/api';

// Constants
export {
    TABLE_NAMES, STORAGE_BUCKETS,
    ORDER_STATUSES, BADGE_TYPES, SETTING_TYPES, BANNER_PAGES,
    DEFAULT_PAGE_SIZE,
} from './constants';

// Validators — Products
export {
    createProductSchema, updateProductSchema,
    createVariantSchema, updateVariantSchema,
} from './validators/product';
export type { CreateProductInput, UpdateProductInput, CreateVariantInput, UpdateVariantInput } from './validators/product';

// Validators — Categories
export {
    createCategorySchema, updateCategorySchema,
} from './validators/category';
export type { CreateCategoryInput, UpdateCategoryInput } from './validators/category';

// Validators — Settings (legacy)
export {
    upsertSettingSchema,
    createBannerSchema, updateBannerSchema,
    createTestimonialSchema, updateTestimonialSchema,
    updateWhatsAppSchema,
    createOrderSchema, updateOrderSchema,
} from './validators/settings';
export type {
    UpsertSettingInput,
    CreateBannerInput, UpdateBannerInput,
    CreateTestimonialInput, UpdateTestimonialInput,
    UpdateWhatsAppInput,
    CreateOrderInput, UpdateOrderInput,
} from './validators/settings';

// Validators — CMS (new)
export {
    updateSiteConfigSchema,
    createHeroSchema, updateHeroSchema,
    createProcessStepSchema, updateProcessStepSchema, reorderStepsSchema,
    updatePageSectionSchema,
    updateWhatsAppExtendedSchema,
    createTestimonialExtendedSchema, updateTestimonialExtendedSchema,
} from './validators/cms';
export type {
    UpdateSiteConfigInput,
    CreateHeroInput, UpdateHeroInput,
    CreateProcessStepInput, UpdateProcessStepInput, ReorderStepsInput,
    UpdatePageSectionInput,
    UpdateWhatsAppExtendedInput,
    CreateTestimonialExtendedInput, UpdateTestimonialExtendedInput,
} from './validators/cms';

// Utilities
export {
    generateSlug, formatPrice, formatDate,
    formatRelativeDate, buildWhatsAppUrl, truncate,
} from './utils/format';
