'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useApi } from '@/hooks/useApi';
import toast from 'react-hot-toast';
import type { Testimonial } from '@rangaa/shared';
import DeleteConfirmModal from '@/components/DeleteConfirmModal';

export default function TestimonialsPage() {
    const { get, post, put, del } = useApi();
    const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState<Testimonial | null>(null);
    const [form, setForm] = useState({ customer_name: '', location: '', rating: 5, message: '', is_active: true, display_order: 0 });
    const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
    const [deleting, setDeleting] = useState(false);

    async function fetchTestimonials(showLoader = true) {
        if (showLoader) setLoading(true);
        const res = await get<Testimonial[]>('/api/v1/testimonials?active=false');
        if (res.success && Array.isArray(res.data)) setTestimonials(res.data);
        setLoading(false);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => { fetchTestimonials(false); }, []);

    function openCreate() { setEditing(null); setForm({ customer_name: '', location: '', rating: 5, message: '', is_active: true, display_order: testimonials.length }); setShowForm(true); }
    function openEdit(t: Testimonial) { setEditing(t); setForm({ customer_name: t.customer_name, location: t.location || '', rating: t.rating, message: t.message, is_active: t.is_active, display_order: t.display_order }); setShowForm(true); }

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        const body = { ...form, location: form.location || null };
        if (editing) {
            const res = await put(`/api/v1/testimonials/${editing.id}`, body); if (res.success) { toast.success('Updated'); setShowForm(false); fetchTestimonials(); } else toast.error('Failed');
        } else {
            const res = await post('/api/v1/testimonials', body); if (res.success) { toast.success('Created'); setShowForm(false); fetchTestimonials(); } else toast.error('Failed');
        }
    }

    async function handleDeleteConfirm() {
        if (!deleteTarget) return;
        setDeleting(true);
        const res = await del(`/api/v1/testimonials/${deleteTarget.id}`);
        setDeleting(false);
        setDeleteTarget(null);
        if (res.success) { toast.success('Testimonial removed'); fetchTestimonials(); } else toast.error('Failed to remove');
    }

    return (
        <div className="p-8">
            <div className="flex items-center justify-between mb-6">
                <div><h1 className="text-2xl font-bold text-text-primary">Testimonials</h1><p className="text-sm text-text-secondary mt-1">{testimonials.length} testimonials</p></div>
                <button onClick={openCreate} className="btn-admin btn-admin-primary">+ Add Testimonial</button>
            </div>

            {showForm && (
                <form onSubmit={handleSubmit} className="admin-card mb-6 space-y-4">
                    <h2 className="text-sm font-semibold text-text-primary">{editing ? 'Edit' : 'New'} Testimonial</h2>
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="admin-label">Customer Name *</label><input className="admin-input w-full" required value={form.customer_name} onChange={e => setForm(p => ({ ...p, customer_name: e.target.value }))} /></div>
                        <div><label className="admin-label">Location</label><input className="admin-input w-full" value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))} placeholder="Trichy, TN" /></div>
                        <div><label className="admin-label">Rating (1-5)</label><input type="number" min={1} max={5} className="admin-input w-full" value={form.rating} onChange={e => setForm(p => ({ ...p, rating: parseInt(e.target.value) || 5 }))} /></div>
                        <div><label className="admin-label">Order</label><input type="number" className="admin-input w-full" value={form.display_order} onChange={e => setForm(p => ({ ...p, display_order: parseInt(e.target.value) || 0 }))} /></div>
                    </div>
                    <div><label className="admin-label">Message *</label><textarea className="admin-input w-full h-24" required value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))} /></div>
                    <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form.is_active} className="admin-checkbox" onChange={e => setForm(p => ({ ...p, is_active: e.target.checked }))} /><span className="text-sm text-text-secondary">Active</span></label>
                    <div className="flex gap-3"><button type="submit" className="btn-admin btn-admin-primary">{editing ? 'Save' : 'Create'}</button><button type="button" onClick={() => setShowForm(false)} className="btn-admin btn-admin-secondary">Cancel</button></div>
                </form>
            )}

            <div className="space-y-3">
                {loading ? <div className="text-text-muted">Loading...</div> : testimonials.length === 0 ? <div className="admin-card text-center p-12"><p className="text-text-muted mb-4">No testimonials</p><button onClick={openCreate} className="btn-admin btn-admin-primary">Add first</button></div> :
                    testimonials.map(t => (
                        <div key={t.id} className="admin-card flex items-start justify-between">
                            <div>
                                <div className="flex items-center gap-2 mb-1"><p className="font-medium text-text-primary">{t.customer_name}</p><span className="text-xs text-text-muted">{t.location}</span><span className={`badge ${t.is_active ? 'badge-success' : 'badge-error'}`}>{t.is_active ? 'Active' : 'Hidden'}</span></div>
                                <p className="text-sm text-text-secondary">{t.message}</p>
                                <p className="text-xs text-text-muted mt-1">{'⭐'.repeat(t.rating)}</p>
                            </div>
                            <div className="flex gap-2 flex-shrink-0">
                                <button onClick={() => openEdit(t)} className="btn-admin btn-admin-secondary text-xs py-1 px-2">Edit</button>
                                <button onClick={() => setDeleteTarget({ id: t.id, name: t.customer_name })} className="text-xs text-error hover:underline">Delete</button>
                            </div>
                        </div>
                    ))
                }
            </div>

            {deleteTarget && (
                <DeleteConfirmModal
                    title="Remove Testimonial"
                    message={`Remove "${deleteTarget.name}"'s review? This action soft-deletes the testimonial — it will be hidden from the site.`}
                    loading={deleting}
                    onConfirm={handleDeleteConfirm}
                    onCancel={() => setDeleteTarget(null)}
                />
            )}
        </div>
    );
}
