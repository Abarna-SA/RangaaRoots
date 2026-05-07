// ═══════════════════════════════════════════════════
// API Request / Response Type Definitions
// ═══════════════════════════════════════════════════

// ── Generic API Response ──
export interface ApiResponse<T = unknown> {
    success: boolean;
    data: T;
    message?: string;
}

export interface ApiErrorResponse {
    success: false;
    error: string;
    details?: Record<string, string[]>;
}

// ── Pagination ──
export interface PaginationParams {
    page?: number;
    limit?: number;
    sort_by?: string;
    sort_order?: 'asc' | 'desc';
    search?: string;
}

export interface PaginatedResponse<T> {
    success: true;
    data: T[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        total_pages: number;
    };
}

// ── Auth ──
export interface LoginRequest {
    email: string;
    password: string;
}

export interface LoginResponse {
    success: true;
    data: {
        access_token: string;
        refresh_token: string;
        user: {
            id: string;
            email: string;
            role: string;
        };
    };
}

export interface AuthUser {
    id: string;
    email: string;
    role: string;
}

// ── Upload ──
export interface UploadResponse {
    success: true;
    data: {
        url: string;
        path: string;
        bucket: string;
    };
}

// ── Reorder ──
export interface ReorderRequest {
    items: Array<{ id: string; display_order: number }>;
}
