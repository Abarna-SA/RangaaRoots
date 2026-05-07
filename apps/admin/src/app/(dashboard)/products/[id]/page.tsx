'use client';

import { useState, useEffect, type FormEvent } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useApi } from '@/hooks/useApi';
import toast from 'react-hot-toast';
import { BADGE_TYPES } from '@rangaa/shared';
import type { Category, ProductWithRelations } from '@rangaa/shared';
import ImageUpload from '@/components/ImageUpload';
import VariantEditor from '@/components/VariantEditor';

export default function EditProductPage() {
    const { get, put } = useApi();
    const router = useRouter();
    const params = useParams();
    const productId = params.id as string;

    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    
    // Using string/number for input fields
    const [form, setForm] = useState({
        name: '', slug: '', description: '', category_id: '', thumbnail_url: '',
        is_active: true, is_featured: false, badge: '',
        rating: '5', review_count: '0', display_order: '0',
    });
    const [features, setFeatures] = useState<string[]>([]);

    useEffect(() => {
        async function load() {
            const [prodRes, catRes] = await Promise.all([
                get<ProductWithRelations>(`/api/v1/products/${productId}`),
                get<Category[]>('/api/v1/categories?active=false'),
            ]);

            if (prodRes.success && prodRes.data) {
                const p = prodRes.data;
                setForm({
                    name: p.name, slug: p.slug, description: p.description || '',
                    category_id: p.category_id, thumbnail_url: p.thumbnail_url || '',
                    is_active: p.is_active, is_featured: p.is_featured, badge: p.badge || '',
                    rating: p.rating.toString(), review_count: p.review_count.toString(), 
                    display_order: p.display_order.toString(),
                });
                setFeatures(p.features || []);
            }
            if (catRes.success && Array.isArray(catRes.data)) {
                setCategories(catRes.data);
            }
            setLoading(false);
        }
        load();
    }, [productId, get]);

    function updateField(field: string, value: unknown) {
        setForm(prev => ({ ...prev, [field]: value }));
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

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setSaving(true);
        
        const body = { 
            ...form, 
            badge: form.badge || null,
            thumbnail_url: form.thumbnail_url || null,
            rating: parseFloat(form.rating) || 0,
            review_count: parseInt(form.review_count) || 0,
            display_order: parseInt(form.display_order) || 0,
            features: features.filter(f => f.trim().length > 0)
        };

        const res = await put(`/api/v1/products/${productId}`, body);
        setSaving(false);

        if (res.success) {
            toast.success('Product updated!');
            router.push('/products');
        } else {
            toast.error(typeof res.message === 'string' ? res.message : 'Failed to update product');
        }
    }

    if (loading) {
        return <div className="p-8 text-text-muted">Loading product...</div>;
    }

    return (
        <div className="p-8 max-w-4xl mx-auto pb-24">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-text-primary">Edit Product</h1>
                <p className="text-sm text-text-secondary mt-1">{form.name}</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    <form id="product-form" onSubmit={handleSubmit} className="space-y-6">
                        {/* Basic Info */}
                        <div className="admin-card space-y-4">
                            <h2 className="text-sm font-semibold text-text-primary uppercase tracking-wider">Basic Info</h2>

                            <div>
                                <label className="admin-label">Product Name *</label>
                                <input className="admin-input w-full" required value={form.name}
                                    onChange={e => updateField('name', e.target.value)} />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="admin-label">Slug</label>
                                    <input className="admin-input w-full" value={form.slug}
                                        onChange={e => updateField('slug', e.target.value)} />
                                </div>
                                <div>
                                    <label className="admin-label">Category *</label>
                                    <select className="admin-input w-full" required value={form.category_id}
                                        onChange={e => updateField('category_id', e.target.value)}>
                                        <option value="">Select a category</option>
                                        {categories.map(c => (
                                            <option key={c.id} value={c.id}>{c.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="admin-label">Description</label>
                                <textarea className="admin-input w-full h-32 resize-y" value={form.description}
                                    onChange={e => updateField('description', e.target.value)} />
                            </div>
                        </div>

                        {/* Media */}
                        <div className="admin-card space-y-4">
                            <h2 className="text-sm font-semibold text-text-primary uppercase tracking-wider">Media</h2>
                            <ImageUpload 
                                label="Thumbnail Image" 
                                value={form.thumbnail_url} 
                                onChange={(url) => updateField('thumbnail_url', url)} 
                            />
                        </div>

                        {/* Highlights / Features */}
                        <div className="admin-card space-y-4">
                            <div className="flex items-center justify-between">
                                <h2 className="text-sm font-semibold text-text-primary uppercase tracking-wider">Highlights (Features)</h2>
                                <button type="button" onClick={addFeature} className="text-primary text-xs font-medium hover:underline">
                                    + Add Highlight
                                </button>
                            </div>
                            
                            {features.length === 0 ? (
                                <p className="text-sm text-text-muted italic">No highlights added. Add some to display bullet points on the product page.</p>
                            ) : (
                                <div className="space-y-3">
                                    {features.map((feature, idx) => (
                                        <div key={idx} className="flex items-center gap-2">
                                            <div className="flex-1">
                                                <input className="admin-input w-full" placeholder="e.g. 100% Organic and Natural" value={feature} onChange={e => updateFeature(idx, e.target.value)} />
                                            </div>
                                            <button type="button" onClick={() => removeFeature(idx)} className="p-2 text-text-muted hover:text-error transition-colors rounded-lg hover:bg-error/10">
                                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </form>
                    
                    {/* Variants (External to main form since it manages its own state/API calls) */}
                    <div className="admin-card space-y-4">
                        <VariantEditor productId={productId} />
                    </div>
                </div>

                {/* Right Sidebar: Settings & Metrics */}
                <div className="space-y-6">
                    <div className="admin-card space-y-4">
                        <h2 className="text-sm font-semibold text-text-primary uppercase tracking-wider">Status</h2>
                        
                        <div className="flex flex-col gap-3">
                            <label className="flex items-center gap-3 cursor-pointer p-3 border border-border rounded-xl hover:bg-surface transition-colors">
                                <input type="checkbox" checked={form.is_active}
                                    onChange={e => updateField('is_active', e.target.checked)} className="admin-checkbox w-5 h-5" />
                                <div>
                                    <span className="block text-sm font-medium text-text-primary">Active</span>
                                    <span className="block text-xs text-text-muted mt-0.5">Visible on consumer store</span>
                                </div>
                            </label>

                            <label className="flex items-center gap-3 cursor-pointer p-3 border border-border rounded-xl hover:bg-surface transition-colors">
                                <input type="checkbox" checked={form.is_featured}
                                    onChange={e => updateField('is_featured', e.target.checked)} className="admin-checkbox w-5 h-5" />
                                <div>
                                    <span className="block text-sm font-medium text-text-primary">Featured</span>
                                    <span className="block text-xs text-text-muted mt-0.5">Show in hero banners</span>
                                </div>
                            </label>
                        </div>
                    </div>

                    <div className="admin-card space-y-4">
                        <h2 className="text-sm font-semibold text-text-primary uppercase tracking-wider">Metrics & Badges</h2>
                        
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

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="admin-label">Rating (0-5)</label>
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

                    {/* Actions */}
                    <div className="admin-card p-4">
                        <button type="submit" form="product-form" disabled={saving} className="btn-admin btn-admin-primary w-full justify-center disabled:opacity-50">
                            {saving ? 'Saving Changes...' : 'Save Product Changes'}
                        </button>
                        <button type="button" onClick={() => router.back()} className="btn-admin w-full justify-center mt-2 border-transparent text-text-muted hover:text-text-primary hover:bg-surface">
                            Cancel & Go Back
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
