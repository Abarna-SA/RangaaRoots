'use client';

import { useAuth } from '@/providers/AuthProvider';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import Sidebar from '@/components/Sidebar';
import { useAdminBrand } from '@/providers/AdminBrandProvider';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { user, isLoading } = useAuth();
    const brand = useAdminBrand();
    const router = useRouter();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    useEffect(() => {
        if (!isLoading && !user) {
            router.push('/login');
        }
    }, [user, isLoading, router]);

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <div className="animate-pulse text-text-muted">Loading...</div>
            </div>
        );
    }

    if (!user) return null;

    return (
        <div className="flex h-screen overflow-hidden bg-background text-text-primary">
            {/* Mobile Top Bar */}
            <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-background-secondary/95 backdrop-blur-xl border-b border-border z-20 flex items-center px-4 justify-between">
                <div className="flex items-center gap-3">
                    <div className="relative w-8 h-8 rounded-lg overflow-hidden bg-surface">
                        <Image src={brand.logo_url} alt={brand.brand_name} fill className="object-contain" sizes="32px" unoptimized />
                    </div>
                    <div>
                        <span className="block text-sm font-semibold leading-none text-text-primary">{brand.brand_name}</span>
                        <span className="block text-[11px] text-text-muted mt-1">Admin Console</span>
                    </div>
                </div>
                <button 
                    onClick={() => setIsMobileMenuOpen(true)}
                    className="p-2 -mr-2 text-text-secondary hover:text-text-primary rounded-lg hover:bg-surface"
                    aria-label="Open navigation"
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                </button>
            </div>

            {/* Backdrop for mobile */}
            {isMobileMenuOpen && (
                <div 
                    className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-30 transition-opacity"
                    onClick={() => setIsMobileMenuOpen(false)}
                />
            )}

            {/* Sidebar */}
            <div className={`
                fixed inset-y-0 left-0 z-40 transform transition-transform duration-300 ease-in-out
                lg:relative lg:translate-x-0 bg-background-secondary border-r border-border
                ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
            `}>
                <Sidebar onClose={() => setIsMobileMenuOpen(false)} />
            </div>

            {/* Main Content */}
            <div className="flex-1 min-w-0 flex flex-col">
                <header className="hidden lg:flex h-16 shrink-0 items-center justify-between border-b border-border bg-background/80 backdrop-blur-xl px-8">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">Operations</p>
                        <p className="text-sm text-text-secondary">Products, orders, content, and store settings</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <a
                            href="http://localhost:3000"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-admin btn-admin-secondary h-9"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                            </svg>
                            Storefront
                        </a>
                        <div className="h-9 rounded-lg border border-border bg-background-secondary px-3 flex items-center gap-2 text-xs text-text-secondary">
                            <span className="w-2 h-2 rounded-full bg-success shadow-[0_0_0_4px_rgba(34,197,94,0.12)]" />
                            API localhost:8787
                        </div>
                    </div>
                </header>
                <main className="flex-1 overflow-auto pt-16 lg:pt-0 w-full relative bg-[radial-gradient(circle_at_top_right,rgba(34,197,94,0.08),transparent_34%),var(--background)]">
                    {children}
                </main>
            </div>
        </div>
    );
}
