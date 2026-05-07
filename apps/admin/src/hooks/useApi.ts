'use client';

import { useAuth } from '@/providers/AuthProvider';
import { useCallback } from 'react';
import type { ApiResponse } from '@rangaa/shared';
import { getApiUrl } from '@/lib/api-url';

/**
 * Generic API fetch hook — automatically attaches JWT token.
 */
export function useApi() {
    const { token, logout } = useAuth();

    const apiFetch = useCallback(async <T = unknown>(
        path: string,
        options: RequestInit = {}
    ): Promise<ApiResponse<T>> => {
        const headers: Record<string, string> = {
            ...(options.headers as Record<string, string> || {}),
        };

        // Only set Content-Type for non-FormData bodies
        if (!(options.body instanceof FormData)) {
            headers['Content-Type'] = 'application/json';
        }

        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        try {
            const res = await fetch(`${getApiUrl()}${path}`, { ...options, headers });

            if (res.status === 401) {
                logout();
                return { success: false, data: null as T, message: 'Session expired' };
            }

            const json = await res.json();
            if (!json.success && !json.message && json.error) {
                return { ...json, message: json.error };
            }
            return json;
        } catch {
            return { success: false, data: null as T, message: 'Network error' };
        }
    }, [token, logout]);

    // Convenience methods
    const get = useCallback(<T = unknown>(path: string) => apiFetch<T>(path), [apiFetch]);

    const post = useCallback(<T = unknown>(path: string, body: unknown) =>
        apiFetch<T>(path, { method: 'POST', body: JSON.stringify(body) }), [apiFetch]);

    const put = useCallback(<T = unknown>(path: string, body: unknown) =>
        apiFetch<T>(path, { method: 'PUT', body: JSON.stringify(body) }), [apiFetch]);

    const del = useCallback(<T = unknown>(path: string) =>
        apiFetch<T>(path, { method: 'DELETE' }), [apiFetch]);

    const upload = useCallback(async (file: File, bucket: string) => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('bucket', bucket);
        return apiFetch<{ url: string; path: string; bucket: string }>(
            '/api/v1/upload', { method: 'POST', body: formData }
        );
    }, [apiFetch]);

    return { apiFetch, get, post, put, del, upload };
}
