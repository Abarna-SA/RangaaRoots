'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useApi } from '@/hooks/useApi';
import { formatPrice } from '@rangaa/shared';

interface DashboardStats {
    total_orders: number;
    total_revenue: number;
    total_products: number;
    total_categories: number;
    pending_orders: number;
    orders_today?: number;
    avg_order_value?: number;
}

const toneClass = {
    primary: {
        dot: 'bg-primary',
        icon: 'bg-primary/10 text-primary ring-primary/15',
    },
    success: {
        dot: 'bg-success',
        icon: 'bg-success/10 text-success ring-success/15',
    },
    warning: {
        dot: 'bg-warning',
        icon: 'bg-warning/10 text-warning ring-warning/15',
    },
    error: {
        dot: 'bg-error',
        icon: 'bg-error/10 text-error ring-error/15',
    },
    info: {
        dot: 'bg-info',
        icon: 'bg-info/10 text-info ring-info/15',
    },
} as const;

function StatSkeleton() {
    return (
        <div className="space-y-4 animate-pulse">
            <div className="h-3 w-24 rounded bg-surface-hover" />
            <div className="h-8 w-28 rounded bg-surface-hover" />
            <div className="h-3 w-36 rounded bg-surface-hover" />
        </div>
    );
}

export default function AdminDashboard() {
    const { get } = useApi();
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        async function fetchStats() {
            setLoading(true);
            setError('');
            const res = await get<DashboardStats>('/api/v1/orders/stats/summary');
            if (res.success) {
                setStats(res.data);
            } else {
                setError(res.message || 'Dashboard data is unavailable');
            }
            setLoading(false);
        }
        void fetchStats();
    }, [get]);

    const kpis = [
        {
            label: 'Revenue',
            value: stats ? formatPrice(stats.total_revenue) : '-',
            detail: `${formatPrice(stats?.avg_order_value ?? 0)} average order value`,
            icon: 'M12 6v12m3-9.75C14.25 7.5 13.2 7 12 7c-1.66 0-3 .9-3 2s1.34 2 3 2 3 .9 3 2-1.34 2-3 2c-1.2 0-2.25-.5-3-1.25',
            tone: 'primary' as const,
        },
        {
            label: 'Orders',
            value: stats?.total_orders ?? '-',
            detail: `${stats?.orders_today ?? 0} placed today`,
            icon: 'M6 7.5h12M6 12h12M6 16.5h7.5M5.25 3.75h13.5A2.25 2.25 0 0121 6v12a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 18V6a2.25 2.25 0 012.25-2.25z',
            tone: 'info' as const,
        },
        {
            label: 'Catalog',
            value: stats?.total_products ?? '-',
            detail: `${stats?.total_categories ?? 0} categories configured`,
            icon: 'M20 7.5l-8-4.5-8 4.5m16 0l-8 4.5m8-4.5v9l-8 4.5m0-9L4 7.5m8 4.5v9M4 7.5v9l8 4.5',
            tone: 'warning' as const,
        },
        {
            label: 'Pending',
            value: stats?.pending_orders ?? '-',
            detail: 'Orders waiting for action',
            icon: 'M12 6v6l3.75 2.25M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
            tone: 'error' as const,
        },
    ];

    const quickActions = [
        {
            label: 'Add Product',
            href: '/products/new',
            detail: 'Create a new catalog item',
            icon: 'M12 4.5v15m7.5-7.5h-15',
            tone: 'primary' as const,
        },
        {
            label: 'Update Orders',
            href: '/orders',
            detail: 'Review pending requests',
            icon: 'M6 7.5h12M6 12h12M6 16.5h7.5',
            tone: 'info' as const,
        },
        {
            label: 'WhatsApp',
            href: '/settings/whatsapp',
            detail: 'Edit phone and messages',
            icon: 'M3.75 5.25A2.25 2.25 0 016 3h2.25l1.5 4.5-1.5.75a12.75 12.75 0 006 6l.75-1.5 4.5 1.5V18a2.25 2.25 0 01-2.25 2.25H15C8.787 20.25 3.75 15.213 3.75 9V5.25z',
            tone: 'success' as const,
        },
        {
            label: 'Edit Homepage',
            href: '/cms/sections',
            detail: 'Tune consumer sections',
            icon: 'M4.5 6.75h15M4.5 12h15M4.5 17.25h9',
            tone: 'warning' as const,
        },
        {
            label: 'Categories',
            href: '/categories',
            detail: 'Manage storefront groups',
            icon: 'M4.5 6.75h15M4.5 12h15M4.5 17.25h15',
            tone: 'primary' as const,
        },
        {
            label: 'Settings',
            href: '/settings',
            detail: 'Brand and store config',
            icon: 'M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.658.844.075.034.149.07.221.108.325.17.716.16 1.031-.028l1.08-.648a1.125 1.125 0 011.37.174l1.833 1.833c.389.389.463.996.174 1.37l-.648 1.08c-.188.315-.198.706-.028 1.031.038.072.074.146.108.221.158.345.47.595.844.658l1.281.213c.542.09.94.56.94 1.11v2.593c0 .55-.398 1.02-.94 1.11l-1.281.213c-.374.063-.686.313-.844.658a6.945 6.945 0 01-.108.221c-.17.325-.16.716.028 1.031l.648 1.08c.289.374.215.981-.174 1.37l-1.833 1.833a1.125 1.125 0 01-1.37.174l-1.08-.648c-.315-.188-.706-.198-1.031-.028a6.945 6.945 0 01-.221.108c-.345.158-.595.47-.658.844l-.213 1.281c-.09.542-.56.94-1.11.94h-2.593c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.063-.374-.313-.686-.658-.844a6.945 6.945 0 01-.221-.108c-.325-.17-.716-.16-1.031.028l-1.08.648a1.125 1.125 0 01-1.37-.174l-1.833-1.833a1.125 1.125 0 01-.174-1.37l.648-1.08c.188-.315.198-.706.028-1.031a6.945 6.945 0 01-.108-.221c-.158-.345-.47-.595-.844-.658l-1.281-.213a1.125 1.125 0 01-.94-1.11v-2.593c0-.55.398-1.02.94-1.11l1.281-.213c.374-.063.686-.313.844-.658.034-.075.07-.149.108-.221.17-.325.16-.716-.028-1.031l-.648-1.08a1.125 1.125 0 01.174-1.37L4.98 5.671a1.125 1.125 0 011.37-.174l1.08.648c.315.188.706.198 1.031.028.072-.038.146-.074.221-.108.345-.158.595-.47.658-.844l.213-1.281zM15 12a3 3 0 11-6 0 3 3 0 016 0z',
            tone: 'info' as const,
        },
    ];

    const moduleStats = [
        {
            label: 'Products',
            value: stats?.total_products ?? '-',
            detail: 'Live catalog',
            tone: 'primary' as const,
        },
        {
            label: 'Pending',
            value: stats?.pending_orders ?? '-',
            detail: 'Need action',
            tone: 'warning' as const,
        },
    ];

    const storeModules = [
        ['Products', '/products', 'Catalog and variants', 'M20 7.5l-8-4.5-8 4.5m16 0l-8 4.5m8-4.5v9l-8 4.5m0-9L4 7.5m8 4.5v9M4 7.5v9l8 4.5', 'primary'],
        ['Categories', '/categories', 'Navigation groups', 'M4.5 6.75h15M4.5 12h15M4.5 17.25h15', 'warning'],
        ['Orders', '/orders', 'Requests and status', 'M6 7.5h12M6 12h12M6 16.5h7.5', 'info'],
        ['Hero CMS', '/cms/hero', 'Top landing section', 'M4.5 5.25h15v13.5h-15zM7.5 9h9M7.5 12h5.25', 'success'],
        ['Store Config', '/settings', 'Brand and contact', 'M12 6v6l3.75 2.25M21 12a9 9 0 11-18 0 9 9 0 0118 0z', 'error'],
        ['Audit Log', '/settings/audit-log', 'Change history', 'M9 12h3.75M9 15h3.75M9 18h3.75m3-15h2.25A2.25 2.25 0 0116.5 5.25V6h1.125A2.625 2.625 0 0120.25 8.625v10.5a2.625 2.625 0 01-2.625 2.625H6.375a2.625 2.625 0 01-2.625-2.625v-10.5A2.625 2.625 0 016.375 6H7.5v-.75A2.25 2.25 0 019.75 3z', 'info'],
    ] as const;

    return (
        <div className="mx-auto w-full max-w-[1500px] px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
            <div className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">Dashboard</h1>
                    <p className="mt-2 max-w-2xl text-sm text-text-secondary">
                        Monitor store health, review pending work, and jump into the highest-value admin actions.
                    </p>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                    <Link href="/products/new" className="btn-admin btn-admin-primary justify-center">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 4.5v15m7.5-7.5h-15" />
                        </svg>
                        Add Product
                    </Link>
                    <Link href="/orders" className="btn-admin btn-admin-secondary justify-center">
                        Review Orders
                    </Link>
                </div>
            </div>

            {error && (
                <div className="mb-5 rounded-xl border border-error/25 bg-error/10 px-4 py-3 text-sm text-error">
                    {error}
                </div>
            )}

            <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
                {kpis.map((card) => (
                    <div key={card.label} className="stat-card group">
                        <div className="mb-4 flex items-center justify-between gap-3">
                            <span className="stat-label">{card.label}</span>
                            <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1 sm:h-10 sm:w-10 ${toneClass[card.tone].icon}`}>
                                <svg className="h-4 w-4 sm:h-5 sm:w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} d={card.icon} />
                                </svg>
                            </div>
                        </div>
                        {loading ? (
                            <StatSkeleton />
                        ) : (
                            <>
                                <p className="stat-value">{card.value}</p>
                                <p className="mt-3 text-xs text-text-muted">{card.detail}</p>
                            </>
                        )}
                    </div>
                ))}
            </section>

            <section className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
                <div className="admin-panel p-4 sm:p-5">
                    <div className="mb-3 flex items-center justify-between gap-3">
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">Quick Actions</p>
                    </div>
                    <div className="grid grid-cols-3 gap-2 sm:gap-3">
                        {quickActions.map((action) => (
                            <Link
                                key={action.href}
                                href={action.href}
                                className="group rounded-lg border border-border bg-background/40 p-2.5 transition-all hover:border-primary/25 hover:bg-primary/5 sm:p-3"
                            >
                                <div className={`mb-2 flex h-8 w-8 items-center justify-center rounded-lg ring-1 ${toneClass[action.tone].icon}`}>
                                    <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d={action.icon} />
                                    </svg>
                                </div>
                                <div className="min-w-0">
                                    <p className="truncate text-xs font-semibold leading-4 text-text-primary sm:text-sm">{action.label}</p>
                                    <p className="mt-0.5 line-clamp-1 text-[10px] leading-3 text-text-muted sm:text-xs sm:leading-4">{action.detail}</p>
                                </div>
                            </Link>
                        ))}
                    </div>
                    <div className="mt-4 border-t border-border pt-4">
                        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">Checklist</p>
                        <div className="grid gap-2 sm:grid-cols-3">
                            {[
                                ['Products', 'Keep stock and featured items fresh.'],
                                ['WhatsApp', 'Confirm phone number and order copy.'],
                                ['Storefront', 'Review hero, sections, and process steps.'],
                            ].map(([title, copy]) => (
                                <div key={title} className="rounded-lg border border-border bg-background/40 px-3 py-2.5">
                                    <div className="flex items-start gap-2">
                                        <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                                            <svg className="h-2.5 w-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.3} d="M5 13l4 4L19 7" />
                                            </svg>
                                        </span>
                                        <div className="min-w-0">
                                            <p className="truncate text-xs font-semibold text-text-primary">{title}</p>
                                            <p className="mt-0.5 line-clamp-2 text-[10px] leading-4 text-text-muted">{copy}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="admin-panel p-4 sm:p-5">
                    <div className="mb-3 flex items-center justify-between gap-3">
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">Store Modules</p>
                        <Link href="/settings/audit-log" className="text-xs font-semibold text-primary hover:text-primary-light sm:text-sm">
                            View audit log
                        </Link>
                    </div>
                    <div className="mb-3 grid grid-cols-2 gap-2">
                        {moduleStats.map((item) => (
                            <div key={item.label} className="rounded-lg border border-border bg-background/40 px-3 py-2">
                                <div className="flex items-center justify-between gap-2">
                                    <p className="truncate text-[10px] font-semibold uppercase tracking-[0.14em] text-text-muted">{item.label}</p>
                                    <span className={`h-1.5 w-1.5 rounded-full ${toneClass[item.tone].dot}`} />
                                </div>
                                <p className="mt-1 text-lg font-bold leading-none text-text-primary">{loading ? '-' : item.value}</p>
                                <p className="mt-1 truncate text-[10px] text-text-muted">{item.detail}</p>
                            </div>
                        ))}
                    </div>
                    <div className="grid grid-cols-3 gap-2 sm:gap-3">
                        {storeModules.map(([label, href, detail, icon, tone]) => (
                            <Link
                                key={href}
                                href={href}
                                className="group rounded-lg border border-border bg-background/40 p-2.5 transition-all hover:border-primary/25 hover:bg-primary/5 sm:p-3"
                            >
                                <div className={`mb-2 flex h-8 w-8 items-center justify-center rounded-lg ring-1 ${toneClass[tone].icon}`}>
                                    <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d={icon} />
                                    </svg>
                                </div>
                                <div className="min-w-0">
                                    <p className="truncate text-xs font-semibold leading-4 text-text-primary sm:text-sm">{label}</p>
                                    <p className="mt-0.5 line-clamp-1 text-[10px] leading-3 text-text-muted sm:text-xs sm:leading-4">{detail}</p>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
}
