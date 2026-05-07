'use client';

import { useState, useEffect, type FormEvent } from 'react';
import { useApi } from '@/hooks/useApi';
import toast from 'react-hot-toast';
import type { ProductVariant } from '@rangaa/shared';

export default function VariantEditor({ productId }: { productId: string }) {
    const { get, post, put, del } = useApi();
    const [variants, setVariants] = useState<ProductVariant[]>([]);
    const [loading, setLoading] = useState(true);
    
    // Creating state
    const [isCreating, setIsCreating] = useState(false);
    
    // Form state
    const [form, setForm] = useState({
        id: '',
        label: '',
        price: '',
        original_price: '',
        stock_qty: '100',
        sku: '',
        is_default: false
    });

    async function loadVariants() {
        setLoading(true);
        const res = await get<ProductVariant[]>(`/api/v1/products/${productId}/variants`);
        if (res.success && Array.isArray(res.data)) {
            setVariants(res.data);
        }
        setLoading(false);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => { loadVariants(); }, [productId]);

    function openCreate() {
        setForm({ id: '', label: '', price: '', original_price: '', stock_qty: '100', sku: '', is_default: variants.length === 0 });
        setIsCreating(true);
    }

    function openEdit(v: ProductVariant) {
        setForm({
            id: v.id,
            label: v.label,
            price: v.price.toString(),
            original_price: v.original_price ? v.original_price.toString() : '',
            stock_qty: v.stock_qty.toString(),
            sku: v.sku || '',
            is_default: v.is_default
        });
        setIsCreating(true);
    }

    async function handleDelete(id: string) {
        if (!confirm('Delete this variant?')) return;
        const res = await del(`/api/v1/products/${productId}/variants/${id}`);
        if (res.success) {
            toast.success('Variant deleted');
            loadVariants();
        } else {
            toast.error('Failed to delete variant');
        }
    }

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        const payload = {
            label: form.label,
            price: parseFloat(form.price),
            original_price: form.original_price ? parseFloat(form.original_price) : null,
            stock_qty: parseInt(form.stock_qty) || 0,
            sku: form.sku || null,
            is_default: form.is_default
        };

        let res;
        if (form.id) {
            res = await put(`/api/v1/products/${productId}/variants/${form.id}`, payload);
        } else {
            res = await post(`/api/v1/products/${productId}/variants`, payload);
        }

        if (res.success) {
            toast.success(form.id ? 'Variant updated' : 'Variant added');
            setIsCreating(false);
            loadVariants();
        } else {
            toast.error(typeof res.message === 'string' ? res.message : 'Error saving variant');
        }
    }

    if (loading) return <div className="text-sm text-text-muted">Loading variants...</div>;

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-text-primary uppercase tracking-wider">Product Variants</h2>
                {!isCreating && (
                    <button onClick={openCreate} className="btn-admin btn-admin-primary text-xs py-1.5 px-3">
                        + Add Variant
                    </button>
                )}
            </div>

            {isCreating && (
                <form onSubmit={handleSubmit} className="bg-grass-light/20 border border-primary/20 p-4 rounded-xl space-y-4">
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        <div>
                            <label className="admin-label">Label (e.g. 500ml)</label>
                            <input required className="admin-input w-full" value={form.label} onChange={e => setForm({...form, label: e.target.value})} />
                        </div>
                        <div>
                            <label className="admin-label">Price (₹)</label>
                            <input required type="number" step="0.01" className="admin-input w-full" value={form.price} onChange={e => setForm({...form, price: e.target.value})} />
                        </div>
                        <div>
                            <label className="admin-label">Original Price (₹)</label>
                            <input type="number" step="0.01" placeholder="Optional" className="admin-input w-full" value={form.original_price} onChange={e => setForm({...form, original_price: e.target.value})} />
                        </div>
                        <div>
                            <label className="admin-label">Stock Qty</label>
                            <input required type="number" className="admin-input w-full" value={form.stock_qty} onChange={e => setForm({...form, stock_qty: e.target.value})} />
                        </div>
                        <div>
                            <label className="admin-label">SKU</label>
                            <input className="admin-input w-full" placeholder="Optional" value={form.sku} onChange={e => setForm({...form, sku: e.target.value})} />
                        </div>
                        <div className="flex items-end pb-2">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" checked={form.is_default} onChange={e => setForm({...form, is_default: e.target.checked})} className="admin-checkbox" />
                                <span className="text-sm font-medium">Default Variant</span>
                            </label>
                        </div>
                    </div>
                    <div className="flex items-center justify-end gap-2 pt-2">
                        <button type="button" onClick={() => setIsCreating(false)} className="btn-admin py-1.5 px-3 text-xs bg-surface border border-border">Cancel</button>
                        <button type="submit" className="btn-admin btn-admin-primary py-1.5 px-3 text-xs">Save Variant</button>
                    </div>
                </form>
            )}

            {!isCreating && variants.length === 0 && (
                <div className="text-center p-6 bg-surface border border-border rounded-xl">
                    <p className="text-sm text-text-muted mb-2">No variants created yet.</p>
                </div>
            )}

            {!isCreating && variants.length > 0 && (
                <div className="overflow-hidden border border-border rounded-xl">
                    <table className="admin-table m-0">
                        <thead>
                            <tr>
                                <th>Label</th>
                                <th>Price</th>
                                <th>Stock</th>
                                <th>Default</th>
                                <th className="text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {variants.map(v => (
                                <tr key={v.id}>
                                    <td className="font-medium">{v.label}</td>
                                    <td>
                                        <span className="text-foreground">₹{v.price}</span>
                                        {v.original_price && <span className="text-xs text-text-muted line-through ml-2">₹{v.original_price}</span>}
                                    </td>
                                    <td>
                                        <span className={v.stock_qty > 0 ? "text-green-600 font-medium" : "text-error font-medium"}>
                                            {v.stock_qty}
                                        </span>
                                    </td>
                                    <td>
                                        {v.is_default && <span className="badge badge-success">Default</span>}
                                    </td>
                                    <td className="text-right">
                                        <button onClick={() => openEdit(v)} className="text-primary hover:underline text-xs mr-3">Edit</button>
                                        <button onClick={() => handleDelete(v.id)} className="text-error hover:underline text-xs">Delete</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
