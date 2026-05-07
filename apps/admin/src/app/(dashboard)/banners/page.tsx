'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useApi } from '@/hooks/useApi';
import toast from 'react-hot-toast';
import type { Banner } from '@rangaa/shared';
import { BANNER_PAGES } from '@rangaa/shared';
import DeleteConfirmModal from '@/components/DeleteConfirmModal';

export default function BannersPage() {
    const { get, post, put, del } = useApi();
    const [banners, setBanners] = useState<Banner[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState<Banner | null>(null);
    const [form, setForm] = useState({ title: '', subtitle: '', image_url: '', cta_text: '', cta_link: '', page: 'home', is_active: true, display_order: 0 });
    const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
    const [deleting, setDeleting] = useState(false);

    async function fetchBanners(showLoader = true) {
        if (showLoader) setLoading(true);
        const res = await get<Banner[]>('/api/v1/banners?active=false');
        if (res.success && Array.isArray(res.data)) setBanners(res.data);
        setLoading(false);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => { fetchBanners(false); }, []);

    function openCreate() { setEditing(null); setForm({ title: '', subtitle: '', image_url: '', cta_text: '', cta_link: '', page: 'home', is_active: true, display_order: banners.length }); setShowForm(true); }
    function openEdit(b: Banner) { setEditing(b); setForm({ title: b.title || '', subtitle: b.subtitle || '', image_url: b.image_url, cta_text: b.cta_text || '', cta_link: b.cta_link || '', page: b.page, is_active: b.is_active, display_order: b.display_order }); setShowForm(true); }

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        const body = { ...form, title: form.title || null, subtitle: form.subtitle || null, cta_text: form.cta_text || null, cta_link: form.cta_link || null };
        if (editing) {
            const res = await put(`/api/v1/banners/${editing.id}`, body); if (res.success) { toast.success('Updated'); setShowForm(false); fetchBanners(); } else toast.error('Failed');
        } else {
            const res = await post('/api/v1/banners', body); if (res.success) { toast.success('Created'); setShowForm(false); fetchBanners(); } else toast.error('Failed');
        }
    }

    async function handleDeleteConfirm() {
        if (!deleteTarget) return;
        setDeleting(true);
        const res = await del(`/api/v1/banners/${deleteTarget.id}`);
        setDeleting(false);
        setDeleteTarget(null);
        if (res.success) { toast.success('Banner removed'); fetchBanners(); } else toast.error('Failed to remove banner');
    }

    return (
        <div className="p-8">
            <div className="flex items-center justify-between mb-6">
                <div><h1 className="text-2xl font-bold text-text-primary">Banners</h1><p className="text-sm text-text-secondary mt-1">{banners.length} banners</p></div>
                <button onClick={openCreate} className="btn-admin btn-admin-primary">+ Add Banner</button>
            </div>

            {showForm && (
                <form onSubmit={handleSubmit} className="admin-card mb-6 space-y-4">
                    <h2 className="text-sm font-semibold text-text-primary">{editing ? 'Edit Banner' : 'New Banner'}</h2>
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="admin-label">Title</label><input className="admin-input w-full" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} /></div>
                        <div><label className="admin-label">Subtitle</label><input className="admin-input w-full" value={form.subtitle} onChange={e => setForm(p => ({ ...p, subtitle: e.target.value }))} /></div>
                        <div><label className="admin-label">Image URL *</label><input className="admin-input w-full" required value={form.image_url} onChange={e => setForm(p => ({ ...p, image_url: e.target.value }))} /></div>
                        <div><label className="admin-label">Page</label>
                            <select className="admin-input w-full" value={form.page} onChange={e => setForm(p => ({ ...p, page: e.target.value }))}>
                                {BANNER_PAGES.map(p => <option key={p} value={p}>{p}</option>)}
                            </select>
                        </div>
                        <div><label className="admin-label">CTA Text</label><input className="admin-input w-full" value={form.cta_text} onChange={e => setForm(p => ({ ...p, cta_text: e.target.value }))} placeholder="Shop Now" /></div>
                        <div><label className="admin-label">CTA Link</label><input className="admin-input w-full" value={form.cta_link} onChange={e => setForm(p => ({ ...p, cta_link: e.target.value }))} placeholder="/shop" /></div>
                    </div>
                    <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form.is_active} className="admin-checkbox" onChange={e => setForm(p => ({ ...p, is_active: e.target.checked }))} /><span className="text-sm text-text-secondary">Active</span></label>
                    <div className="flex gap-3"><button type="submit" className="btn-admin btn-admin-primary">{editing ? 'Save' : 'Create'}</button><button type="button" onClick={() => setShowForm(false)} className="btn-admin btn-admin-secondary">Cancel</button></div>
                </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {loading ? <div className="text-text-muted">Loading...</div> : banners.length === 0 ? <div className="admin-card text-center p-12 col-span-2"><p className="text-text-muted mb-4">No banners</p><button onClick={openCreate} className="btn-admin btn-admin-primary">Add banner</button></div> :
                    banners.map(b => (
                        <div key={b.id} className="admin-card">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            {b.image_url && <img src={b.image_url} alt={b.title || ''} className="w-full h-32 object-cover rounded-lg mb-3" />}
                            <div className="flex items-start justify-between">
                                <div><p className="font-medium text-text-primary">{b.title || 'Untitled'}</p><p className="text-xs text-text-muted">{b.page} • Order: {b.display_order}</p></div>
                            <div className="flex gap-2">
                                <button onClick={() => openEdit(b)} className="btn-admin btn-admin-secondary text-xs py-1 px-2">Edit</button>
                                <button onClick={() => setDeleteTarget({ id: b.id, title: b.title || 'this banner' })} className="text-xs text-error hover:underline">Delete</button>
                            </div>
                            </div>
                        </div>
                    ))
                }
            </div>

            {deleteTarget && (
                <DeleteConfirmModal
                    title="Remove Banner"
                    message={`Remove "${deleteTarget.title}"? The banner will be deactivated and hidden from the site.`}
                    loading={deleting}
                    onConfirm={handleDeleteConfirm}
                    onCancel={() => setDeleteTarget(null)}
                />
            )}
        </div>
    );
}
