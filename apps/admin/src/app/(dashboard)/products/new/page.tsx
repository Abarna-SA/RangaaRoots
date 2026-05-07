'use client';

import { useState, type FormEvent, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApi } from '@/hooks/useApi';
import toast from 'react-hot-toast';
import { generateSlug, BADGE_TYPES } from '@rangaa/shared';
import type { Category } from '@rangaa/shared';
import ImageUpload from '@/components/ImageUpload';

interface LocalVariant {
    label: string;
    price: string;
    original_price: string;
    stock_qty: string;
    sku: string;
    is_default: boolean;
}

export default function NewProductPage() {
    const { get, post } = useApi();
    const router = useRouter();
    const [categories, setCategories] = useState<Category[]>([]);
    const [saving, setSaving] = useState(false);

    const [form, setForm] = useState({
        name: '', slug: '', description: '', category_id: '', thumbnail_url: '',
        is_active: true, is_featured: false, badge: '',
        rating: '5', review_count: '0', display_order: '0',
    });
    const [features, setFeatures] = useState<string[]>([]);
    
    // Local variant state
    const [variants, setVariants] = useState<LocalVariant[]>([]);
    const [isAddingVariant, setIsAddingVariant] = useState(false);
    const [vForm, setVForm] = useState<LocalVariant>({
        label: '', price: '', original_price: '', stock_qty: '100', sku: '', is_default: false
    });

    useEffect(() => {
        get<Category[]>('/api/v1/categories?active=false').then(res => {
            if (res.success && Array.isArray(res.data)) setCategories(res.data);
        });
    }, [get]);

    function updateField(field: string, value: unknown) {
        setForm(prev => ({ ...prev, [field]: value }));
        if (field === 'name' && !form.slug) {
            setForm(prev => ({ ...prev, slug: generateSlug(value as string) }));
        }
    }

    function updateFeature(index: number, value: string) {
        const newFeatures = [...features];
        newFeatures[index] = value;
        setFeatures(newFeatures);
    }

    function addFeature() {
        setFeatures([...features, '']);
    }

    function removeFeature(index: number) {
        setFeatures(features.filter((_, i) => i !== index));
    }

    function saveLocalVariant() {
        if (!vForm.label || !vForm.price) {
            toast.error('Label and Price are required for a variant');
            return;
        }
        setVariants([...variants, { ...vForm, is_default: variants.length === 0 ? true : vForm.is_default }]);
        setIsAddingVariant(false);
        setVForm({ label: '', price: '', original_price: '', stock_qty: '100', sku: '', is_default: false });
    }

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setSaving(true);

        const body = {
            ...form,
            slug: form.slug || generateSlug(form.name),
            badge: form.badge || null,
            thumbnail_url: form.thumbnail_url || null,
            rating: parseFloat(form.rating) || 0,
            review_count: parseInt(form.review_count) || 0,
            display_order: parseInt(form.display_order) || 0,
            features: features.filter(f => f.trim().length > 0)
        };

        const res = await post<{ id: string }>('/api/v1/products', body);
        
        if (res.success && typeof res.data === 'object' && res.data && 'id' in res.data) {
            const productId = (res.data as { id: string }).id;
            
            // Loop through variants and create them sequentially
            let variantsSuccess = true;
            for (const v of variants) {
                const variantPayload = {
                    label: v.label,
                    price: parseFloat(v.price),
                    original_price: v.original_price ? parseFloat(v.original_price) : null,
                    stock_qty: parseInt(v.stock_qty) || 0,
                    sku: v.sku || null,
                    is_default: v.is_default,
                    product_id: productId
                };
                
                const vRes = await post(`/api/v1/products/${productId}/variants`, variantPayload);
                if (!vRes.success) {
                    variantsSuccess = false;
                    toast.error(`Failed to add variant: ${v.label}`);
                }
            }

            setSaving(false);

            if (variantsSuccess) {
                toast.success('Product and variants created successfully!');
                router.push('/products');
            } else {
                toast.success('Product created, but some variants failed.');
                router.push(`/products/${productId}`);
            }
        } else {
            setSaving(false);
            toast.error(typeof res.message === 'string' ? res.message : 'Failed to create product');
        }
    }

    const selectedCategory = categories.find(c => c.id === form.category_id);
    const cleanFeatures = features.filter(f => f.trim().length > 0);
    const totalQueuedStock = variants.reduce((sum, variant) => sum + (parseInt(variant.stock_qty) || 0), 0);
    const lowestVariantPrice = variants
        .map(variant => parseFloat(variant.price))
        .filter(price => Number.isFinite(price))
        .sort((a, b) => a - b)[0];
    const completionItems = [
        { label: 'Info', done: Boolean(form.name && form.slug && form.category_id) },
        { label: 'Media', done: Boolean(form.thumbnail_url) },
        { label: 'Variants', done: variants.length > 0 },
        { label: 'Copy', done: Boolean(form.description || cleanFeatures.length > 0) },
    ];
    const completionScore = Math.round((completionItems.filter(item => item.done).length / completionItems.length) * 100);

    return (
        <div className="mx-auto w-full max-w-[1500px] px-4 py-5 pb-28 sm:px-6 lg:px-8 lg:py-8">
            <div className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
                <div>
                    <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                        <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                        Catalog command
                    </div>
                    <h1 className="text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">Add Product</h1>
                    <p className="mt-2 max-w-2xl text-sm text-text-secondary">
                        Create the catalog listing, purchase variants, storefront metadata, and publishing state from one focused workflow.
                    </p>
                </div>
                <div className="grid grid-cols-3 gap-2 sm:min-w-[420px]">
                    {[
                        ['Readiness', `${completionScore}%`, 'Setup complete'],
                        ['Variants', variants.length, 'Queued to save'],
                        ['Stock', totalQueuedStock, 'Units ready'],
                    ].map(([label, value, detail]) => (
                        <div key={label} className="rounded-xl border border-border bg-background-secondary/80 px-3 py-2.5">
                            <p className="truncate text-[10px] font-semibold uppercase tracking-[0.14em] text-text-muted">{label}</p>
                            <p className="mt-1 text-lg font-bold leading-none text-text-primary">{value}</p>
                            <p className="mt-1 truncate text-[10px] text-text-muted">{detail}</p>
                        </div>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
                <div className="space-y-5">
                    <form id="product-form" onSubmit={handleSubmit} className="space-y-5">
                        <section className="admin-panel overflow-hidden">
                            <div className="border-b border-border px-4 py-4 sm:px-5">
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">Product Identity</p>
                                        <h2 className="mt-1 text-lg font-semibold text-text-primary">Core listing details</h2>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {completionItems.map(item => (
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

                            <div className="grid gap-4 p-4 sm:p-5 lg:grid-cols-2">
                                <div className="lg:col-span-2">
                                    <label className="admin-label">Product Name *</label>
                                    <input
                                        className="admin-input w-full"
                                        required
                                        value={form.name}
                                        onChange={e => updateField('name', e.target.value)}
                                        placeholder="e.g. Organic Ponni Rice"
                                    />
                                </div>

                                <div>
                                    <label className="admin-label">Slug</label>
                                    <input
                                        className="admin-input w-full"
                                        value={form.slug}
                                        onChange={e => updateField('slug', e.target.value)}
                                        placeholder="organic-ponni-rice"
                                    />
                                </div>
                                <div>
                                    <label className="admin-label">Category *</label>
                                    <select
                                        className="admin-input w-full"
                                        required
                                        value={form.category_id}
                                        onChange={e => updateField('category_id', e.target.value)}
                                    >
                                        <option value="">Select a category</option>
                                        {categories.map(c => (
                                            <option key={c.id} value={c.id}>{c.name}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="lg:col-span-2">
                                    <label className="admin-label">Description</label>
                                    <textarea
                                        className="admin-input min-h-36 w-full resize-y"
                                        value={form.description}
                                        onChange={e => updateField('description', e.target.value)}
                                        placeholder="Write the customer-facing product story, usage details, and quality notes..."
                                    />
                                </div>
                            </div>
                        </section>

                        <section className="grid gap-5 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
                            <div className="admin-panel p-4 sm:p-5">
                                <div className="mb-4">
                                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">Media</p>
                                    <h2 className="mt-1 text-lg font-semibold text-text-primary">Product thumbnail</h2>
                                </div>
                                <ImageUpload
                                    label="Thumbnail Image"
                                    value={form.thumbnail_url}
                                    onChange={(url) => updateField('thumbnail_url', url)}
                                />
                            </div>

                            <div className="admin-panel p-4 sm:p-5">
                                <div className="mb-4 flex items-center justify-between gap-3">
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">Highlights</p>
                                        <h2 className="mt-1 text-lg font-semibold text-text-primary">Customer proof points</h2>
                                    </div>
                                    <button type="button" onClick={addFeature} className="btn-admin btn-admin-secondary px-3 py-1.5 text-xs">
                                        Add
                                    </button>
                                </div>

                                {features.length === 0 ? (
                                    <div className="rounded-xl border border-dashed border-border bg-background/30 p-4 text-sm text-text-muted">
                                        Add short benefits such as sourcing, purity, shelf life, or usage.
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        {features.map((feature, idx) => (
                                            <div key={idx} className="flex items-center gap-2 rounded-xl border border-border bg-background/40 p-2">
                                                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary">
                                                    {idx + 1}
                                                </span>
                                                <input
                                                    className="admin-input min-w-0 flex-1"
                                                    placeholder="e.g. 100% organic and naturally processed"
                                                    value={feature}
                                                    onChange={e => updateFeature(idx, e.target.value)}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => removeFeature(idx)}
                                                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-error/10 hover:text-error"
                                                >
                                                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                    </svg>
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </section>
                    </form>

                    <section className="admin-panel overflow-hidden">
                        <div className="border-b border-border px-4 py-4 sm:px-5">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">Product Variants</p>
                                    <h2 className="mt-1 text-lg font-semibold text-text-primary">Purchase options queue</h2>
                                </div>
                                {!isAddingVariant && (
                                    <button type="button" onClick={() => setIsAddingVariant(true)} className="btn-admin btn-admin-primary justify-center px-3 py-2 text-xs">
                                        Add Variant
                                    </button>
                                )}
                            </div>
                        </div>

                        <div className="p-4 sm:p-5">
                            {variants.length > 0 ? (
                                <div className="grid gap-3 md:grid-cols-2">
                                    {variants.map((v, i) => (
                                        <div key={`${v.label}-${i}`} className="rounded-xl border border-border bg-background/40 p-4">
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="min-w-0">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <p className="truncate text-sm font-semibold text-text-primary">{v.label}</p>
                                                        {v.is_default && <span className="badge badge-success">Default</span>}
                                                    </div>
                                                    <p className="mt-1 text-xs text-text-muted">{v.sku || 'No SKU assigned'}</p>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => setVariants(variants.filter((_, idx) => idx !== i))}
                                                    className="text-xs font-semibold text-error hover:text-error"
                                                >
                                                    Remove
                                                </button>
                                            </div>
                                            <div className="mt-4 grid grid-cols-3 gap-2">
                                                <div className="rounded-lg border border-border bg-background-secondary/70 px-3 py-2">
                                                    <p className="text-[10px] uppercase tracking-[0.12em] text-text-muted">Price</p>
                                                    <p className="mt-1 text-sm font-bold text-text-primary">₹{v.price}</p>
                                                </div>
                                                <div className="rounded-lg border border-border bg-background-secondary/70 px-3 py-2">
                                                    <p className="text-[10px] uppercase tracking-[0.12em] text-text-muted">MRP</p>
                                                    <p className="mt-1 text-sm font-bold text-text-primary">{v.original_price ? `₹${v.original_price}` : '-'}</p>
                                                </div>
                                                <div className="rounded-lg border border-border bg-background-secondary/70 px-3 py-2">
                                                    <p className="text-[10px] uppercase tracking-[0.12em] text-text-muted">Stock</p>
                                                    <p className={`mt-1 text-sm font-bold ${parseInt(v.stock_qty) > 0 ? 'text-success' : 'text-error'}`}>{v.stock_qty}</p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                !isAddingVariant && (
                                    <div className="rounded-xl border border-dashed border-border bg-background/30 p-5 text-center">
                                        <p className="text-sm font-semibold text-text-primary">No variants queued</p>
                                        <p className="mt-1 text-xs text-text-muted">Add at least one size, pack, or weight option so customers can purchase this product.</p>
                                    </div>
                                )
                            )}

                            {isAddingVariant && (
                                <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
                                    <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                                        <div>
                                            <label className="admin-label">Label *</label>
                                            <input required className="admin-input w-full" placeholder="500g / 1kg" value={vForm.label} onChange={e => setVForm({...vForm, label: e.target.value})} />
                                        </div>
                                        <div>
                                            <label className="admin-label">Price (₹) *</label>
                                            <input required type="number" step="0.01" className="admin-input w-full" value={vForm.price} onChange={e => setVForm({...vForm, price: e.target.value})} />
                                        </div>
                                        <div>
                                            <label className="admin-label">Original Price (₹)</label>
                                            <input type="number" step="0.01" placeholder="Optional" className="admin-input w-full" value={vForm.original_price} onChange={e => setVForm({...vForm, original_price: e.target.value})} />
                                        </div>
                                        <div>
                                            <label className="admin-label">Stock Qty</label>
                                            <input required type="number" className="admin-input w-full" value={vForm.stock_qty} onChange={e => setVForm({...vForm, stock_qty: e.target.value})} />
                                        </div>
                                        <div>
                                            <label className="admin-label">SKU</label>
                                            <input className="admin-input w-full" placeholder="Optional" value={vForm.sku} onChange={e => setVForm({...vForm, sku: e.target.value})} />
                                        </div>
                                        <div className="flex items-end">
                                            <label className="flex min-h-10 w-full cursor-pointer items-center gap-2 rounded-lg border border-border bg-background/40 px-3 py-2">
                                                <input type="checkbox" checked={vForm.is_default} onChange={e => setVForm({...vForm, is_default: e.target.checked})} className="admin-checkbox" />
                                                <span className="text-sm font-medium text-text-primary">Default</span>
                                            </label>
                                        </div>
                                    </div>
                                    <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-end">
                                        <button type="button" onClick={() => setIsAddingVariant(false)} className="btn-admin btn-admin-secondary justify-center px-3 py-2 text-xs">Cancel</button>
                                        <button type="button" onClick={saveLocalVariant} className="btn-admin btn-admin-primary justify-center px-3 py-2 text-xs">Save Variant Queue</button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </section>
                </div>

                <aside className="space-y-5 xl:sticky xl:top-24 xl:self-start">
                    <section className="admin-panel overflow-hidden">
                        <div className="border-b border-border px-4 py-4">
                            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">Live Preview</p>
                            <h2 className="mt-1 text-lg font-semibold text-text-primary">Storefront card</h2>
                        </div>
                        <div className="p-4">
                            <div className="overflow-hidden rounded-2xl border border-border bg-background/50">
                                <div className="flex aspect-[4/3] items-center justify-center bg-surface">
                                    {form.thumbnail_url ? (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img src={form.thumbnail_url} alt="" className="h-full w-full object-cover" />
                                    ) : (
                                        <div className="text-center">
                                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} d="M4.5 6.75h15v10.5h-15zM7.5 15l2.25-2.25 1.5 1.5 2.25-3 3 3.75" />
                                                </svg>
                                            </div>
                                            <p className="mt-2 text-xs text-text-muted">Thumbnail preview</p>
                                        </div>
                                    )}
                                </div>
                                <div className="p-4">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="badge badge-success">{form.badge || 'New'}</span>
                                        <span className="text-xs font-semibold text-warning">★ {form.rating || '5.0'}</span>
                                    </div>
                                    <h3 className="mt-3 line-clamp-2 text-lg font-semibold leading-tight text-text-primary">
                                        {form.name || 'Product name'}
                                    </h3>
                                    <p className="mt-1 text-xs text-text-muted">{selectedCategory?.name || 'Category not selected'}</p>
                                    <div className="mt-4 flex items-end justify-between gap-3">
                                        <div>
                                            <p className="text-[10px] uppercase tracking-[0.14em] text-text-muted">Starts at</p>
                                            <p className="text-xl font-bold text-text-primary">
                                                {lowestVariantPrice ? `₹${lowestVariantPrice}` : '₹0'}
                                            </p>
                                        </div>
                                        <p className="text-xs text-text-muted">{variants.length} variant{variants.length === 1 ? '' : 's'}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="admin-panel p-4">
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">Publishing</p>
                        <div className="mt-4 space-y-3">
                            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-background/40 p-3 transition-colors hover:bg-surface">
                                <input type="checkbox" checked={form.is_active}
                                    onChange={e => updateField('is_active', e.target.checked)} className="admin-checkbox h-5 w-5" />
                                <div>
                                    <span className="block text-sm font-semibold text-text-primary">Active</span>
                                    <span className="block text-xs text-text-muted">Visible on consumer store</span>
                                </div>
                            </label>

                            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-background/40 p-3 transition-colors hover:bg-surface">
                                <input type="checkbox" checked={form.is_featured}
                                    onChange={e => updateField('is_featured', e.target.checked)} className="admin-checkbox h-5 w-5" />
                                <div>
                                    <span className="block text-sm font-semibold text-text-primary">Featured</span>
                                    <span className="block text-xs text-text-muted">Prioritize in storefront sections</span>
                                </div>
                            </label>
                        </div>
                    </section>

                    <section className="admin-panel p-4">
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">Merchandising</p>
                        <div className="mt-4 space-y-4">
                            <div>
                                <label className="admin-label">Badge</label>
                                <select className="admin-input w-full" value={form.badge}
                                    onChange={e => updateField('badge', e.target.value)}>
                                    <option value="">None</option>
                                    {BADGE_TYPES.map(b => (
                                        <option key={b} value={b}>{b.charAt(0).toUpperCase() + b.slice(1)}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="admin-label">Rating</label>
                                    <input type="number" step="0.1" min="0" max="5" className="admin-input w-full" value={form.rating}
                                        onChange={e => updateField('rating', e.target.value)} />
                                </div>
                                <div>
                                    <label className="admin-label">Reviews</label>
                                    <input type="number" min="0" className="admin-input w-full" value={form.review_count}
                                        onChange={e => updateField('review_count', e.target.value)} />
                                </div>
                            </div>

                            <div>
                                <label className="admin-label">Display Order</label>
                                <input type="number" className="admin-input w-full" value={form.display_order}
                                    onChange={e => updateField('display_order', e.target.value)} />
                            </div>
                        </div>
                    </section>

                    <section className="admin-panel p-4">
                        <div className="mb-4">
                            <div className="flex items-center justify-between gap-3">
                                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">Readiness</p>
                                <span className="text-sm font-bold text-primary">{completionScore}%</span>
                            </div>
                            <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-hover">
                                <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${completionScore}%` }} />
                            </div>
                        </div>
                        <button type="submit" form="product-form" disabled={saving} className="btn-admin btn-admin-primary w-full flex-col justify-center py-3 text-sm tracking-wide disabled:opacity-50">
                            {saving ? 'Creating Product...' : 'Create Product'}
                            {variants.length > 0 && !saving && (
                                <span className="mt-0.5 block text-[10px] font-normal opacity-70">Including {variants.length} queued variant{variants.length === 1 ? '' : 's'}</span>
                            )}
                        </button>
                        <button type="button" onClick={() => router.back()} className="btn-admin mt-2 w-full justify-center border-transparent py-2 text-text-muted hover:bg-surface hover:text-text-primary">
                            Cancel
                        </button>
                    </section>
                </aside>
            </div>
        </div>
    );
}
