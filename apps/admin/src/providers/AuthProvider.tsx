'use client';

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type { AuthUser } from '@rangaa/shared';
import { getApiUrl } from '@/lib/api-url';

interface AuthContextType {
    user: AuthUser | null;
    token: string | null;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<{ error?: string }>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
    user: null, token: null, isLoading: true,
    login: async () => ({}), logout: () => { },
});

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const sessionCookieAttrs = useCallback(() => {
        if (typeof window === 'undefined') return 'path=/; SameSite=Lax';
        const secure = window.location.protocol === 'https:' ? '; Secure' : '';
        return `path=/; SameSite=Lax${secure}`;
    }, []);

    // Restore session on mount (sessionStorage only, never localStorage)
    useEffect(() => {
        void Promise.resolve().then(() => {
            const stored = sessionStorage.getItem('rangaa_auth');
            if (stored) {
                try {
                    const { access_token, user: u } = JSON.parse(stored);
                    setToken(access_token);
                    setUser(u);
                } catch { /* noop */ }
            }
            setIsLoading(false);
        });
    }, []);

    const login = useCallback(async (email: string, password: string) => {
        try {
            const res = await fetch(`${getApiUrl()}/api/v1/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });
            const data = await res.json();

            if (!data.success) {
                return { error: data.error || 'Login failed' };
            }

            setToken(data.data.access_token);
            setUser(data.data.user);
            // Persist only the short-lived access token and user profile in session storage.
            // Refresh tokens are intentionally not stored in web storage.
            sessionStorage.setItem('rangaa_auth', JSON.stringify({
                access_token: data.data.access_token,
                user: data.data.user,
            }));
            // Set a lightweight session flag cookie so Next.js middleware can
            // protect routes at the edge level. This is NOT the auth token.
            // Phase 2: Replace with HttpOnly access_token cookie.
            document.cookie = `rangaa_session=1; ${sessionCookieAttrs()}`;

            return {};
        } catch {
            return { error: 'Network error. Please try again.' };
        }
    }, [sessionCookieAttrs]);

    const logout = useCallback(() => {
        if (token) {
            fetch(`${getApiUrl()}/api/v1/auth/logout`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` },
            }).catch(() => { });
        }
        setToken(null);
        setUser(null);
        sessionStorage.removeItem('rangaa_auth');
        // Clear the session flag cookie so middleware redirects to login
        document.cookie = `rangaa_session=; ${sessionCookieAttrs()}; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
    }, [token, sessionCookieAttrs]);

    return (
        <AuthContext.Provider value={{ user, token, isLoading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
