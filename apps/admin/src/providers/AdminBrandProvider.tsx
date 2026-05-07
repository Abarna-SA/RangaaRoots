'use client';

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { getApiUrl } from '@/lib/api-url';

type AdminBrandConfig = {
    brand_name: string;
    logo_url: string;
};

const DEFAULT_BRAND: AdminBrandConfig = {
    brand_name: 'Rangaa Roots',
    logo_url: '/App_Logo/app_icon.png',
};

const AdminBrandContext = createContext<AdminBrandConfig>(DEFAULT_BRAND);

function setIconLink(rel: string, href: string) {
    let link = document.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
    if (!link) {
        link = document.createElement('link');
        link.rel = rel;
        document.head.appendChild(link);
    }
    link.href = href;
}

export function AdminBrandProvider({ children }: { children: ReactNode }) {
    const [brand, setBrand] = useState<AdminBrandConfig>(DEFAULT_BRAND);

    useEffect(() => {
        let cancelled = false;

        async function loadBrand() {
            try {
                const res = await fetch(`${getApiUrl()}/api/v1/config/brand`, { cache: 'no-store' });
                const json = await res.json();
                if (!cancelled && json.success && json.data) {
                    setBrand({
                        brand_name: json.data.brand_name || DEFAULT_BRAND.brand_name,
                        logo_url: json.data.logo_url || DEFAULT_BRAND.logo_url,
                    });
                }
            } catch {
                if (!cancelled) setBrand(DEFAULT_BRAND);
            }
        }

        void loadBrand();
        return () => { cancelled = true; };
    }, []);

    useEffect(() => {
        document.title = `${brand.brand_name} — Admin Panel`;
        setIconLink('icon', brand.logo_url);
        setIconLink('apple-touch-icon', brand.logo_url);
    }, [brand]);

    const value = useMemo(() => brand, [brand]);

    return (
        <AdminBrandContext.Provider value={value}>
            {children}
        </AdminBrandContext.Provider>
    );
}

export function useAdminBrand() {
    return useContext(AdminBrandContext);
}
