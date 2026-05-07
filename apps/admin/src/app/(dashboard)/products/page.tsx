'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { useApi } from '@/hooks/useApi';
import { formatPrice } from '@rangaa/shared';
import type { Category, ProductWithRelations } from '@rangaa/shared';

type StatusFilter = 'all' | 'active' | 'inactive' | 'featured';
type ViewMode = 'grid' | 'list';

export default function ProductsPage() {
    const { get, del } = useApi();
    const [products, setProducts] = useState<ProductWithRelations[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);
    const [viewMode, setViewMode] = useState<ViewMode>('grid');

    const fetchProducts = useCallback(async (showLoader = true) => {
        if (showLoader) setLoading(true);
        setError('');

        const params = new URLSearchParams({
            active: 'false',
            limit: '100',
            sort_by: 'display_order',
            sort_order: 'asc',
        });
        if (search.trim()) params.set('search', search.trim());

        const res = await get<ProductWithRelations[]>(`/api/v1/products?${params}`);
        if (res.success && Array.isArray(res.data)) {
            setProducts(res.data);
        } else {
            setProducts([]);
            setError(res.message || 'Products could not be loaded');
        }
        setLoading(false);
    }, [get, search]);

    const fetchCategories = useCallback(async () => {
        const res = await get<Category[]>('/api/v1/categories?active=false');
        if (res.success && Array.isArray(res.data)) {
            setCategories(res.data);
        }
    }, [get]);

    useEffect(() => {
        void Promise.resolve().then(async () => {
            await Promise.all([fetchProducts(false), fetchCategories()]);
        });
    }, [fetchProducts, fetchCategories]);

    async function handleDelete(id: string, name: string) {
        if (!confirm(`Delete "${name}"? This will mark the product inactive.`)) return;
        const res = await del(`/api/v1/products/${id}`);
        if (res.success) {
            toast.success('Product marked inactive');
            void fetchProducts();
        } else {
            toast.error(res.message || 'Failed to update product');
        }
    }

    const sortedCategories = useMemo(
        () => [...categories].sort((a, b) => a.display_order - b.display_order || a.name.localeCompare(b.name)),
        [categories]
    );

    const filteredProducts = useMemo(() => {
        return products.filter(product => {
            if (statusFilter === 'active' && !product.is_active) return false;
            if (statusFilter === 'inactive' && product.is_active) return false;
            if (statusFilter === 'featured' && !product.is_featured) return false;
            if (categoryFilter !== 'all' && product.category_id !== categoryFilter) return false;
            return true;
        });
    }, [products, statusFilter, categoryFilter]);

    const stats = useMemo(() => {
        const active = products.filter(product => product.is_active).length;
        const featured = products.filter(product => product.is_featured).length;
        const variants = products.reduce((sum, product) => sum + (product.variants?.length ?? 0), 0);
        const stock = products.reduce(
            (sum, product) => sum + (product.variants?.reduce((variantSum, variant) => variantSum + (variant.stock_qty || 0), 0) ?? 0),
            0
        );

        return [
            { label: 'Products', value: products.length, detail: `${active} active`, tone: 'primary', icon: 'M20 7.5l-8-4.5-8 4.5m16 0l-8 4.5m8-4.5v9l-8 4.5m0-9L4 7.5m8 4.5v9M4 7.5v9l8 4.5' },
            { label: 'Variants', value: variants, detail: 'Purchase options', tone: 'info', icon: 'M4.5 6.75h15M4.5 12h15M4.5 17.25h15' },
            { label: 'Stock', value: stock, detail: 'Units configured', tone: 'success', icon: 'M20 7.5l-8-4.5-8 4.5m16 0l-8 4.5m8-4.5v9l-8 4.5m0-9L4 7.5m8 4.5v9M4 7.5v9l8 4.5' },
            { label: 'Featured', value: featured, detail: 'Storefront priority', tone: 'warning', icon: 'M11.48 3.499a.562.562 0 011.04 0l2.125 5.111 5.518.442c.499.04.701.663.321.988l-4.204 3.602 1.285 5.385a.562.562 0 01-.84.61L12 16.75l-4.725 2.887a.562.562 0 01-.84-.61l1.285-5.385-4.204-3.602a.562.562 0 01.321-.988l5.518-.442 2.125-5.111z' },
        ] as const;
    }, [products]);

    const statusTabs: Array<{ label: string; value: StatusFilter }> = [
        { label: 'All', value: 'all' },
        { label: 'Active', value: 'active' },
        { label: 'Inactive', value: 'inactive' },
        { label: 'Featured', value: 'featured' },
    ];

    const selectedCategoryLabel = categoryFilter === 'all'
        ? `All categories (${sortedCategories.length})`
        : sortedCategories.find(category => category.id === categoryFilter)?.name || 'Selected category';

    return (
        <div className="mx-auto w-full max-w-[1500px] px-4 py-5 pb-24 sm:px-6 lg:px-8 lg:py-8">
            <div className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">Products</h1>
                    <p className="mt-2 max-w-2xl text-sm text-text-secondary">
                        Manage catalog visibility, variants, stock, badges, and storefront merchandising.
                    </p>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                    <button onClick={() => void Promise.all([fetchProducts(), fetchCategories()])} className="btn-admin btn-admin-secondary justify-center">
                        Refresh
                    </button>
                    <Link href="/products/new" className="btn-admin btn-admin-primary justify-center">
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 4.5v15m7.5-7.5h-15" />
                        </svg>
                        Add Product
                    </Link>
                </div>
            </div>

            {error && (
                <div className="mb-5 rounded-xl border border-error/25 bg-error/10 px-4 py-3 text-sm text-error">
                    {error}
                </div>
            )}

            <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
                {stats.map(card => (
                    <div key={card.label} className="stat-card">
                        <div className="mb-4 flex items-center justify-between gap-3">
                            <span className="stat-label">{card.label}</span>
                            <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1 ${
                                card.tone === 'primary' ? 'bg-primary/10 text-primary ring-primary/15' :
                                card.tone === 'info' ? 'bg-info/10 text-info ring-info/15' :
                                card.tone === 'success' ? 'bg-success/10 text-success ring-success/15' :
                                'bg-warning/10 text-warning ring-warning/15'
                            }`}>
                                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} d={card.icon} />
                                </svg>
                            </div>
                        </div>
                        <p className="stat-value">{loading ? '-' : card.value}</p>
                        <p className="mt-3 text-xs text-text-muted">{card.detail}</p>
                    </div>
                ))}
            </section>

            <section className="admin-panel mt-4 p-4 sm:p-5">
                <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_auto_auto] xl:items-center">
                    <div className="relative">
                        <svg className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                        </svg>
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search products by name..."
                            className="admin-input w-full pl-10"
                            style={{ paddingLeft: '2.5rem' }}
                        />
                    </div>
                    <div className="grid grid-cols-4 gap-1 rounded-xl border border-border bg-background/40 p-1">
                        {statusTabs.map(tab => (
                            <button
                                key={tab.value}
                                onClick={() => setStatusFilter(tab.value)}
                                className={`rounded-lg px-3 py-2 text-xs font-semibold transition-all ${
                                    statusFilter === tab.value
                                        ? 'bg-primary text-white'
                                        : 'text-text-muted hover:bg-surface hover:text-text-primary'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                    <div className="relative xl:w-64">
                        <button
                            type="button"
                            onClick={() => setCategoryMenuOpen(open => !open)}
                            onBlur={() => window.setTimeout(() => setCategoryMenuOpen(false), 120)}
                            className="admin-input flex min-h-10 w-full items-center justify-between gap-3 text-left"
                        >
                            <span className="truncate">{selectedCategoryLabel}</span>
                            <svg className={`h-4 w-4 shrink-0 text-text-muted transition-transform ${categoryMenuOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M6 9l6 6 6-6" />
                            </svg>
                        </button>
                        {categoryMenuOpen && (
                            <div className="absolute right-0 z-30 mt-2 max-h-72 w-full overflow-y-auto rounded-xl border border-border bg-background-secondary p-1 shadow-2xl shadow-black/40">
                                <button
                                    type="button"
                                    onMouseDown={(event) => event.preventDefault()}
                                    onClick={() => { setCategoryFilter('all'); setCategoryMenuOpen(false); }}
                                    className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                                        categoryFilter === 'all'
                                            ? 'bg-primary text-white'
                                            : 'text-text-secondary hover:bg-surface hover:text-text-primary'
                                    }`}
                                >
                                    <span>All categories</span>
                                    <span className="text-xs opacity-75">{sortedCategories.length}</span>
                                </button>
                                {sortedCategories.map(category => (
                                    <button
                                        key={category.id}
                                        type="button"
                                        onMouseDown={(event) => event.preventDefault()}
                                        onClick={() => { setCategoryFilter(category.id); setCategoryMenuOpen(false); }}
                                        className={`mt-1 flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                                            categoryFilter === category.id
                                                ? 'bg-primary text-white'
                                                : 'text-text-secondary hover:bg-surface hover:text-text-primary'
                                        }`}
                                    >
                                        <span className="truncate">{category.name}</span>
                                        <span className="text-xs opacity-70">{category.is_active ? 'Active' : 'Inactive'}</span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </section>

            <section className="mt-4">
                <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">Product Library</p>
                        <p className="mt-1 text-sm text-text-secondary">{filteredProducts.length} of {products.length} products shown</p>
                    </div>
                    <div className="grid grid-cols-2 gap-1 rounded-xl border border-border bg-background/40 p-1 sm:w-56">
                        {[
                            { label: 'Grid', value: 'grid' as const, icon: 'M3.75 5.25h6v6h-6v-6zm10.5 0h6v6h-6v-6zm-10.5 10.5h6v6h-6v-6zm10.5 0h6v6h-6v-6z' },
                            { label: 'List', value: 'list' as const, icon: 'M4.5 6.75h15M4.5 12h15M4.5 17.25h15' },
                        ].map(item => (
                            <button
                                key={item.value}
                                type="button"
                                onClick={() => setViewMode(item.value)}
                                className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-all ${
                                    viewMode === item.value
                                        ? 'bg-primary text-white'
                                        : 'text-text-muted hover:bg-surface hover:text-text-primary'
                                }`}
                            >
                                <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d={item.icon} />
                                </svg>
                                {item.label}
                            </button>
                        ))}
                    </div>
                </div>

                {loading ? (
                    <div className="admin-panel p-6">
                        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                            {Array.from({ length: 6 }).map((_, index) => (
                                <div key={index} className="h-56 animate-pulse rounded-2xl border border-border bg-surface/60" />
                            ))}
                        </div>
                    </div>
                ) : filteredProducts.length === 0 ? (
                    <div className="admin-panel flex flex-col items-center justify-center px-6 py-16 text-center">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                            <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} d="M20 7.5l-8-4.5-8 4.5m16 0l-8 4.5m8-4.5v9l-8 4.5m0-9L4 7.5m8 4.5v9M4 7.5v9l8 4.5" />
                            </svg>
                        </div>
                        <h2 className="mt-4 text-lg font-semibold text-text-primary">No products found</h2>
                        <p className="mt-1 max-w-md text-sm text-text-muted">
                            {error ? 'Fix the API issue above, then refresh the catalog.' : 'Adjust filters or add a new product to start building the catalog.'}
                        </p>
                        <Link href="/products/new" className="btn-admin btn-admin-primary mt-5">Add Product</Link>
                    </div>
                ) : viewMode === 'list' ? (
                    <div className="admin-panel overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Product</th>
                                        <th>Category</th>
                                        <th>Status</th>
                                        <th>Price</th>
                                        <th>Variants</th>
                                        <th>Stock</th>
                                        <th>Rating</th>
                                        <th className="text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredProducts.map(product => {
                                        const variantCount = product.variants?.length ?? 0;
                                        const stock = product.variants?.reduce((sum, variant) => sum + (variant.stock_qty || 0), 0) ?? 0;
                                        const defaultVariant = product.variants?.find(variant => variant.is_default) ?? product.variants?.[0];
                                        const price = defaultVariant?.price ?? 0;

                                        return (
                                            <tr key={product.id}>
                                                <td>
                                                    <div className="flex min-w-72 items-center gap-3">
                                                        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-surface text-xs text-text-muted">
                                                            {product.thumbnail_url ? (
                                                                // eslint-disable-next-line @next/next/no-img-element
                                                                <img src={product.thumbnail_url} alt="" className="h-full w-full object-cover" />
                                                            ) : (
                                                                <span>N/A</span>
                                                            )}
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p className="line-clamp-1 font-semibold text-text-primary">{product.name}</p>
                                                            <p className="mt-0.5 max-w-xs truncate text-xs text-text-muted">{product.slug}</p>
                                                            <div className="mt-1 flex flex-wrap gap-1">
                                                                {product.badge && <span className="badge badge-warning">{product.badge}</span>}
                                                                {product.is_featured && <span className="badge badge-info">Featured</span>}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="text-text-secondary">{product.category?.name || 'No category'}</td>
                                                <td>
                                                    <span className={`badge ${product.is_active ? 'badge-success' : 'badge-error'}`}>
                                                        {product.is_active ? 'Active' : 'Inactive'}
                                                    </span>
                                                </td>
                                                <td className="font-semibold text-text-primary">{formatPrice(price)}</td>
                                                <td className="font-semibold text-text-primary">{variantCount}</td>
                                                <td>
                                                    <span className={`font-semibold ${stock > 0 ? 'text-success' : 'text-error'}`}>{stock}</span>
                                                </td>
                                                <td className="font-semibold text-warning">★ {product.rating}</td>
                                                <td className="text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <Link href={`/products/${product.id}`} className="btn-admin btn-admin-secondary px-3 py-1.5 text-xs">
                                                            Edit
                                                        </Link>
                                                        <button
                                                            onClick={() => handleDelete(product.id, product.name)}
                                                            className="btn-admin px-3 py-1.5 text-xs text-error hover:bg-error/10"
                                                        >
                                                            Disable
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {filteredProducts.map(product => {
                            const variantCount = product.variants?.length ?? 0;
                            const stock = product.variants?.reduce((sum, variant) => sum + (variant.stock_qty || 0), 0) ?? 0;
                            const defaultVariant = product.variants?.find(variant => variant.is_default) ?? product.variants?.[0];
                            const price = defaultVariant?.price ?? 0;

                            return (
                                <article key={product.id} className="admin-panel overflow-hidden transition-all hover:border-border-light">
                                    <div className="relative flex aspect-[16/10] items-center justify-center bg-surface">
                                        {product.thumbnail_url ? (
                                            // eslint-disable-next-line @next/next/no-img-element
                                            <img src={product.thumbnail_url} alt="" className="h-full w-full object-cover" />
                                        ) : (
                                            <div className="text-center text-text-muted">
                                                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-background/60">
                                                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} d="M4.5 6.75h15v10.5h-15zM7.5 15l2.25-2.25 1.5 1.5 2.25-3 3 3.75" />
                                                    </svg>
                                                </div>
                                                <p className="mt-2 text-xs">No image</p>
                                            </div>
                                        )}
                                        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
                                            <span className={`badge ${product.is_active ? 'badge-success' : 'badge-error'}`}>
                                                {product.is_active ? 'Active' : 'Inactive'}
                                            </span>
                                            {product.is_featured && <span className="badge badge-info">Featured</span>}
                                            {product.badge && <span className="badge badge-warning">{product.badge}</span>}
                                        </div>
                                    </div>

                                    <div className="p-4">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <h2 className="line-clamp-2 text-base font-semibold leading-5 text-text-primary">{product.name}</h2>
                                                <p className="mt-1 truncate text-xs text-text-muted">{product.category?.name || 'No category'} · {product.slug}</p>
                                            </div>
                                            <div className="shrink-0 text-right">
                                                <p className="text-[10px] uppercase tracking-[0.14em] text-text-muted">From</p>
                                                <p className="text-lg font-bold leading-none text-text-primary">{formatPrice(price)}</p>
                                            </div>
                                        </div>

                                        <div className="mt-4 grid grid-cols-3 gap-2">
                                            <div className="rounded-lg border border-border bg-background/40 px-3 py-2">
                                                <p className="text-[10px] uppercase tracking-[0.12em] text-text-muted">Variants</p>
                                                <p className="mt-1 text-sm font-bold text-text-primary">{variantCount}</p>
                                            </div>
                                            <div className="rounded-lg border border-border bg-background/40 px-3 py-2">
                                                <p className="text-[10px] uppercase tracking-[0.12em] text-text-muted">Stock</p>
                                                <p className={`mt-1 text-sm font-bold ${stock > 0 ? 'text-success' : 'text-error'}`}>{stock}</p>
                                            </div>
                                            <div className="rounded-lg border border-border bg-background/40 px-3 py-2">
                                                <p className="text-[10px] uppercase tracking-[0.12em] text-text-muted">Rating</p>
                                                <p className="mt-1 text-sm font-bold text-warning">★ {product.rating}</p>
                                            </div>
                                        </div>

                                        <div className="mt-4 flex gap-2">
                                            <Link href={`/products/${product.id}`} className="btn-admin btn-admin-primary flex-1 justify-center px-3 py-2 text-xs">
                                                Edit
                                            </Link>
                                            <button
                                                onClick={() => handleDelete(product.id, product.name)}
                                                className="btn-admin justify-center px-3 py-2 text-xs text-error hover:bg-error/10"
                                            >
                                                Disable
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </section>
        </div>
    );
}
