'use client';

import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { useApi } from '@/hooks/useApi';
import DeleteConfirmModal from '@/components/DeleteConfirmModal';
import ImageUpload from '@/components/ImageUpload';
import { generateSlug } from '@rangaa/shared';
import type { Category } from '@rangaa/shared';

type CategoryRow = Category & {
    products?: Array<{ count?: number }> | { count?: number } | null;
};

type CategoryForm = {
    name: string;
    slug: string;
    description: string;
    icon: string;
    image_url: string;
    color_class: string;
    is_active: boolean;
    display_order: number;
};

type ViewMode = 'grid' | 'list';

const initialForm: CategoryForm = {
    name: '',
    slug: '',
    description: '',
    icon: '',
    image_url: '',
    color_class: 'from-primary/20 to-primary/5',
    is_active: true,
    display_order: 0,
};

const colorPresets = [
    { label: 'Forest', value: 'from-primary/20 to-primary/5', swatch: 'bg-primary' },
    { label: 'Harvest', value: 'from-warning/20 to-warning/5', swatch: 'bg-warning' },
    { label: 'Blue', value: 'from-info/20 to-info/5', swatch: 'bg-info' },
    { label: 'Fresh', value: 'from-success/20 to-success/5', swatch: 'bg-success' },
];

function getProductCount(category: CategoryRow): number {
    if (Array.isArray(category.products)) return category.products[0]?.count ?? 0;
    return category.products?.count ?? 0;
}

function toForm(category: CategoryRow): CategoryForm {
    return {
        name: category.name,
        slug: category.slug,
        description: category.description || '',
        icon: category.icon || '',
        image_url: category.image_url || '',
        color_class: category.color_class || initialForm.color_class,
        is_active: category.is_active,
        display_order: category.display_order,
    };
}

export default function CategoriesPage() {
    const { get, post, put, del } = useApi();
    const [categories, setCategories] = useState<CategoryRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [editing, setEditing] = useState<CategoryRow | null>(null);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState<CategoryForm>(initialForm);
    const [viewMode, setViewMode] = useState<ViewMode>('grid');
    const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
    const [deleting, setDeleting] = useState(false);

    const fetchCategories = useCallback(async (showLoader = true) => {
        if (showLoader) setLoading(true);
        setError('');

        const res = await get<CategoryRow[]>('/api/v1/categories?active=false');
        if (res.success && Array.isArray(res.data)) {
            setCategories(res.data);
        } else {
            setCategories([]);
            setError(res.message || 'Categories could not be loaded');
        }
        setLoading(false);
    }, [get]);

    useEffect(() => {
        void Promise.resolve().then(() => fetchCategories(false));
    }, [fetchCategories]);

    function updateForm<K extends keyof CategoryForm>(field: K, value: CategoryForm[K]) {
        setForm(prev => {
            const next = { ...prev, [field]: value };
            if (field === 'name' && !prev.slug) next.slug = generateSlug(String(value));
            return next;
        });
    }

    function openCreate() {
        setEditing(null);
        setForm({ ...initialForm, display_order: categories.length });
        setShowForm(true);
    }

    function openEdit(category: CategoryRow) {
        setEditing(category);
        setForm(toForm(category));
        setShowForm(true);
    }

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setSaving(true);

        const body = {
            ...form,
            slug: form.slug || generateSlug(form.name),
            description: form.description || null,
            icon: form.icon || null,
            image_url: form.image_url || null,
            color_class: form.color_class || null,
        };

        const res = editing
            ? await put(`/api/v1/categories/${editing.id}`, body)
            : await post('/api/v1/categories', body);

        setSaving(false);
        if (res.success) {
            toast.success(editing ? 'Category updated' : 'Category created');
            setShowForm(false);
            await fetchCategories();
        } else {
            toast.error(res.message || (editing ? 'Failed to update category' : 'Failed to create category'));
        }
    }

    async function handleDeleteConfirm() {
        if (!deleteTarget) return;
        setDeleting(true);
        const res = await del(`/api/v1/categories/${deleteTarget.id}`);
        setDeleting(false);
        setDeleteTarget(null);
        if (res.success) {
            toast.success('Category deactivated');
            await fetchCategories();
        } else {
            toast.error(String((res as unknown as Record<string, unknown>).error || res.message || 'Cannot delete category'));
        }
    }

    const stats = useMemo(() => {
        const active = categories.filter(category => category.is_active).length;
        const productCount = categories.reduce((sum, category) => sum + getProductCount(category), 0);
        return [
            { label: 'Categories', value: categories.length, detail: `${active} active`, tone: 'primary', icon: 'M4.5 6.75h15M4.5 12h15M4.5 17.25h15' },
            { label: 'Products', value: productCount, detail: 'Mapped to categories', tone: 'success', icon: 'M20 7.5l-8-4.5-8 4.5m16 0l-8 4.5m8-4.5v9l-8 4.5m0-9L4 7.5m8 4.5v9M4 7.5v9l8 4.5' },
            { label: 'Inactive', value: categories.length - active, detail: 'Hidden from store', tone: 'warning', icon: 'M12 6v6l3.75 2.25M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
            { label: 'Next Order', value: categories.length, detail: 'Auto assigned', tone: 'info', icon: 'M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5' },
        ] as const;
    }, [categories]);

    const readinessItems = [
        { label: 'Name', done: Boolean(form.name.trim()) },
        { label: 'Slug', done: Boolean((form.slug || generateSlug(form.name)).trim()) },
        { label: 'Visual', done: Boolean(form.icon || form.image_url) },
        { label: 'Copy', done: Boolean(form.description.trim()) },
    ];
    const readiness = Math.round((readinessItems.filter(item => item.done).length / readinessItems.length) * 100);

    return (
        <div className="mx-auto w-full max-w-[1500px] px-4 py-5 pb-24 sm:px-6 lg:px-8 lg:py-8">
            <div className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">Categories</h1>
                    <p className="mt-2 max-w-2xl text-sm text-text-secondary">
                        Build storefront navigation, product grouping, and category visuals from one polished admin surface.
                    </p>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                    <button onClick={() => void fetchCategories()} className="btn-admin btn-admin-secondary justify-center">
                        Refresh
                    </button>
                    <button onClick={openCreate} className="btn-admin btn-admin-primary justify-center">
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 4.5v15m7.5-7.5h-15" />
                        </svg>
                        Add Category
                    </button>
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
                                card.tone === 'success' ? 'bg-success/10 text-success ring-success/15' :
                                card.tone === 'warning' ? 'bg-warning/10 text-warning ring-warning/15' :
                                'bg-info/10 text-info ring-info/15'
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

            {showForm && (
                <section className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
                    <form onSubmit={handleSubmit} className="admin-panel overflow-hidden">
                        <div className="border-b border-border px-4 py-4 sm:px-5">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">
                                        {editing ? 'Edit Category' : 'Add Category'}
                                    </p>
                                    <h2 className="mt-1 text-lg font-semibold text-text-primary">
                                        {editing ? editing.name : 'Create a storefront collection'}
                                    </h2>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {readinessItems.map(item => (
                                        <span
                                            key={item.label}
                                            className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] ${
                                                item.done ? 'bg-primary/10 text-primary' : 'bg-surface-hover text-text-muted'
                                            }`}
                                        >
                                            {item.label}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="grid gap-5 p-4 sm:p-5 lg:grid-cols-2">
                            <div className="lg:col-span-2">
                                <label className="admin-label">Category Name *</label>
                                <input
                                    className="admin-input w-full"
                                    required
                                    value={form.name}
                                    onChange={e => updateForm('name', e.target.value)}
                                    placeholder="e.g. Traditional Rice"
                                />
                            </div>
                            <div>
                                <label className="admin-label">Slug</label>
                                <input
                                    className="admin-input w-full"
                                    value={form.slug}
                                    onChange={e => updateForm('slug', e.target.value)}
                                    placeholder="traditional-rice"
                                />
                            </div>
                            <div>
                                <label className="admin-label">Display Order</label>
                                <input
                                    type="number"
                                    className="admin-input w-full"
                                    value={form.display_order}
                                    onChange={e => updateForm('display_order', parseInt(e.target.value) || 0)}
                                />
                            </div>
                            <div>
                                <label className="admin-label">Icon</label>
                                <input
                                    className="admin-input w-full"
                                    value={form.icon}
                                    onChange={e => updateForm('icon', e.target.value)}
                                    placeholder="Short icon or emoji"
                                />
                            </div>
                            <div>
                                <label className="admin-label">Color Theme</label>
                                <div className="grid grid-cols-4 gap-2">
                                    {colorPresets.map(preset => (
                                        <button
                                            key={preset.value}
                                            type="button"
                                            onClick={() => updateForm('color_class', preset.value)}
                                            className={`rounded-lg border px-2 py-2 text-xs font-semibold transition-all ${
                                                form.color_class === preset.value
                                                    ? 'border-primary/40 bg-primary/10 text-primary'
                                                    : 'border-border bg-background/40 text-text-muted hover:border-primary/25'
                                            }`}
                                        >
                                            <span className={`mx-auto mb-1 block h-3 w-3 rounded-full ${preset.swatch}`} />
                                            {preset.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="lg:col-span-2">
                                <label className="admin-label">Description</label>
                                <textarea
                                    className="admin-input min-h-28 w-full resize-y"
                                    value={form.description}
                                    onChange={e => updateForm('description', e.target.value)}
                                    placeholder="Describe what belongs in this category and how customers should understand it."
                                />
                            </div>
                            <div className="lg:col-span-2">
                                <ImageUpload
                                    label="Category Image"
                                    value={form.image_url}
                                    onChange={url => updateForm('image_url', url)}
                                />
                            </div>
                            <div className="lg:col-span-2 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
                                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-background/40 p-3">
                                    <input
                                        type="checkbox"
                                        checked={form.is_active}
                                        className="admin-checkbox h-5 w-5"
                                        onChange={e => updateForm('is_active', e.target.checked)}
                                    />
                                    <div>
                                        <span className="block text-sm font-semibold text-text-primary">Active</span>
                                        <span className="block text-xs text-text-muted">Show this category on the consumer store</span>
                                    </div>
                                </label>
                                <div className="flex flex-col gap-2 sm:flex-row">
                                    <button type="button" onClick={() => setShowForm(false)} className="btn-admin btn-admin-secondary justify-center">
                                        Cancel
                                    </button>
                                    <button type="submit" disabled={saving} className="btn-admin btn-admin-primary justify-center disabled:opacity-50">
                                        {saving ? 'Saving...' : editing ? 'Save Category' : 'Create Category'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </form>

                    <aside className="admin-panel overflow-hidden xl:sticky xl:top-24 xl:self-start">
                        <div className="border-b border-border px-4 py-4">
                            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">Preview</p>
                            <h2 className="mt-1 text-lg font-semibold text-text-primary">Storefront tile</h2>
                        </div>
                        <div className="p-4">
                            <div className={`overflow-hidden rounded-2xl border border-border bg-gradient-to-br ${form.color_class || initialForm.color_class}`}>
                                <div className="flex aspect-[16/10] items-center justify-center bg-background/30">
                                    {form.image_url ? (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img src={form.image_url} alt="" className="h-full w-full object-cover" />
                                    ) : (
                                        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-background/70 text-2xl text-text-primary">
                                            {form.icon || 'C'}
                                        </div>
                                    )}
                                </div>
                                <div className="p-4">
                                    <div className="flex items-center justify-between gap-3">
                                        <span className={`badge ${form.is_active ? 'badge-success' : 'badge-error'}`}>
                                            {form.is_active ? 'Active' : 'Inactive'}
                                        </span>
                                        <span className="text-xs font-semibold text-text-muted">Order {form.display_order}</span>
                                    </div>
                                    <h3 className="mt-3 line-clamp-2 text-lg font-semibold leading-tight text-text-primary">
                                        {form.name || 'Category name'}
                                    </h3>
                                    <p className="mt-1 line-clamp-2 text-xs leading-5 text-text-secondary">
                                        {form.description || 'Category description appears here.'}
                                    </p>
                                    <div className="mt-4">
                                        <div className="flex items-center justify-between gap-3">
                                            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-text-muted">Readiness</p>
                                            <p className="text-sm font-bold text-primary">{readiness}%</p>
                                        </div>
                                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-background/60">
                                            <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${readiness}%` }} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </aside>
                </section>
            )}

            <section className="mt-4">
                <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">Category Library</p>
                        <p className="mt-1 text-sm text-text-secondary">{categories.length} categories configured</p>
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
                                <div key={index} className="h-44 animate-pulse rounded-2xl border border-border bg-surface/60" />
                            ))}
                        </div>
                    </div>
                ) : categories.length === 0 ? (
                    <div className="admin-panel flex flex-col items-center justify-center px-6 py-16 text-center">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                            <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} d="M4.5 6.75h15M4.5 12h15M4.5 17.25h15" />
                            </svg>
                        </div>
                        <h2 className="mt-4 text-lg font-semibold text-text-primary">No categories yet</h2>
                        <p className="mt-1 max-w-md text-sm text-text-muted">Create your first storefront collection to organize products.</p>
                        <button onClick={openCreate} className="btn-admin btn-admin-primary mt-5">Add Category</button>
                    </div>
                ) : viewMode === 'list' ? (
                    <div className="admin-panel overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Category</th>
                                        <th>Visual</th>
                                        <th>Status</th>
                                        <th>Products</th>
                                        <th>Order</th>
                                        <th className="text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {categories.map(category => {
                                        const productCount = getProductCount(category);
                                        return (
                                            <tr key={category.id}>
                                                <td>
                                                    <div className="min-w-0">
                                                        <p className="font-semibold text-text-primary">{category.name}</p>
                                                        <p className="mt-0.5 max-w-xs truncate text-xs text-text-muted">{category.slug}</p>
                                                        <p className="mt-1 line-clamp-1 max-w-md text-xs text-text-secondary">
                                                            {category.description || 'No description added yet.'}
                                                        </p>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="flex items-center gap-2">
                                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-surface text-base">
                                                            {category.image_url ? (
                                                                // eslint-disable-next-line @next/next/no-img-element
                                                                <img src={category.image_url} alt="" className="h-full w-full object-cover" />
                                                            ) : (
                                                                <span>{category.icon || 'C'}</span>
                                                            )}
                                                        </div>
                                                        <span className={`h-3 w-8 rounded-full bg-gradient-to-r ${category.color_class || initialForm.color_class}`} />
                                                    </div>
                                                </td>
                                                <td>
                                                    <span className={`badge ${category.is_active ? 'badge-success' : 'badge-error'}`}>
                                                        {category.is_active ? 'Active' : 'Inactive'}
                                                    </span>
                                                </td>
                                                <td className="font-semibold text-text-primary">{productCount}</td>
                                                <td className="text-text-secondary">{category.display_order}</td>
                                                <td className="text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <button onClick={() => openEdit(category)} className="btn-admin btn-admin-secondary px-3 py-1.5 text-xs">
                                                            Edit
                                                        </button>
                                                        <button
                                                            onClick={() => setDeleteTarget({ id: category.id, name: category.name })}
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
                        {categories.map(category => {
                            const productCount = getProductCount(category);
                            return (
                                <article key={category.id} className="admin-panel overflow-hidden transition-all hover:border-border-light">
                                    <div className={`h-2 bg-gradient-to-r ${category.color_class || initialForm.color_class}`} />
                                    <div className="p-4">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex min-w-0 items-center gap-3">
                                                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-surface text-lg">
                                                    {category.image_url ? (
                                                        // eslint-disable-next-line @next/next/no-img-element
                                                        <img src={category.image_url} alt="" className="h-full w-full object-cover" />
                                                    ) : (
                                                        <span>{category.icon || 'C'}</span>
                                                    )}
                                                </div>
                                                <div className="min-w-0">
                                                    <h2 className="truncate text-base font-semibold text-text-primary">{category.name}</h2>
                                                    <p className="truncate text-xs text-text-muted">{category.slug}</p>
                                                </div>
                                            </div>
                                            <span className={`badge ${category.is_active ? 'badge-success' : 'badge-error'}`}>
                                                {category.is_active ? 'Active' : 'Inactive'}
                                            </span>
                                        </div>
                                        <p className="mt-4 line-clamp-2 min-h-10 text-sm leading-5 text-text-secondary">
                                            {category.description || 'No description added yet.'}
                                        </p>
                                        <div className="mt-4 grid grid-cols-2 gap-2">
                                            <div className="rounded-lg border border-border bg-background/40 px-3 py-2">
                                                <p className="text-[10px] uppercase tracking-[0.12em] text-text-muted">Products</p>
                                                <p className="mt-1 text-sm font-bold text-text-primary">{productCount}</p>
                                            </div>
                                            <div className="rounded-lg border border-border bg-background/40 px-3 py-2">
                                                <p className="text-[10px] uppercase tracking-[0.12em] text-text-muted">Order</p>
                                                <p className="mt-1 text-sm font-bold text-text-primary">{category.display_order}</p>
                                            </div>
                                        </div>
                                        <div className="mt-4 flex gap-2">
                                            <button onClick={() => openEdit(category)} className="btn-admin btn-admin-primary flex-1 justify-center px-3 py-2 text-xs">
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => setDeleteTarget({ id: category.id, name: category.name })}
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

            {deleteTarget && (
                <DeleteConfirmModal
                    title="Delete Category"
                    message={`Delete "${deleteTarget.name}"? This will deactivate the category. Categories with active products cannot be deleted.`}
                    loading={deleting}
                    onConfirm={handleDeleteConfirm}
                    onCancel={() => setDeleteTarget(null)}
                />
            )}
        </div>
    );
}
