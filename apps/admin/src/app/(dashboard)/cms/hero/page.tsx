'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useApi } from '@/hooks/useApi';
import toast from 'react-hot-toast';

interface HeroSection {
    id: string;
    title: string;
    subtitle: string;
    tagline: string;
    quote: string;
    bg_image_url: string;
    bg_image_alt: string;
    cta_primary_text: string;
    cta_primary_link: string;
    cta_secondary_text: string;
    cta_secondary_link: string;
    position: string;
    is_active: boolean;
}

export default function HeroEditorPage() {
    const { get, put } = useApi();
    const [heroes, setHeroes] = useState<HeroSection[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [editing, setEditing] = useState<HeroSection | null>(null);

    useEffect(() => {
        async function load() {
            const res = await get<HeroSection[]>('/api/v1/hero/all');
            if (res.success && res.data) setHeroes(res.data);
            setLoading(false);
        }
        load();
    }, [get]);

    function startEdit(hero: HeroSection) {
        setEditing({ ...hero });
    }

    function updateField<K extends keyof HeroSection>(key: K, value: HeroSection[K]) {
        if (editing) setEditing({ ...editing, [key]: value });
    }

    async function handleSave(e: FormEvent) {
        e.preventDefault();
        if (!editing) return;
        setSaving(true);

        const res = await put(`/api/v1/hero/${editing.id}`, {
            title: editing.title,
            subtitle: editing.subtitle,
            tagline: editing.tagline,
            quote: editing.quote,
            bg_image_url: editing.bg_image_url,
            bg_image_alt: editing.bg_image_alt,
            cta_primary_text: editing.cta_primary_text,
            cta_primary_link: editing.cta_primary_link,
            cta_secondary_text: editing.cta_secondary_text,
            cta_secondary_link: editing.cta_secondary_link,
            is_active: editing.is_active,
        });

        setSaving(false);
        if (res.success) {
            toast.success('Hero section saved!');
            setHeroes(prev => prev.map(h => h.id === editing.id ? editing : h));
            setEditing(null);
        } else {
            toast.error('Failed to save');
        }
    }

    if (loading) {
        return (
            <div className="p-8">
                <div className="animate-pulse space-y-4">
                    <div className="h-8 bg-surface-hover rounded w-48" />
                    <div className="admin-card h-64 bg-surface-hover rounded" />
                </div>
            </div>
        );
    }

    return (
        <div className="p-8 max-w-3xl">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-text-primary">Hero Sections</h1>
                <p className="text-sm text-text-secondary mt-1">Manage the hero banners on your consumer website</p>
            </div>

            {/* Hero List */}
            {!editing && (
                <div className="space-y-4">
                    {heroes.length === 0 && (
                        <div className="admin-card text-center py-12 text-text-muted">
                            <p className="text-lg mb-2">No hero sections yet</p>
                            <p className="text-sm">Hero sections will appear after running the database migration</p>
                        </div>
                    )}
                    {heroes.map(hero => (
                        <div key={hero.id} className="admin-card">
                            <div className="flex items-start justify-between">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <h3 className="font-semibold text-text-primary">{hero.title}</h3>
                                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                                            hero.is_active 
                                                ? 'bg-success/10 text-success' 
                                                : 'bg-text-muted/10 text-text-muted'
                                        }`}>
                                            {hero.is_active ? 'Active' : 'Inactive'}
                                        </span>
                                        <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">
                                            {hero.position}
                                        </span>
                                    </div>
                                    <p className="text-sm text-text-secondary">{hero.subtitle}</p>
                                    <p className="text-xs text-text-muted mt-1">{hero.tagline}</p>
                                </div>
                                <button
                                    onClick={() => startEdit(hero)}
                                    className="btn-admin btn-admin-secondary text-sm"
                                >
                                    Edit
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Edit Form */}
            {editing && (
                <form onSubmit={handleSave} className="space-y-4">
                    <div className="admin-card space-y-4">
                        <h2 className="text-sm font-semibold text-text-primary uppercase tracking-wider">Text Content</h2>
                        <div>
                            <label className="admin-label">Title *</label>
                            <input className="admin-input w-full" value={editing.title}
                                onChange={e => updateField('title', e.target.value)} required />
                        </div>
                        <div>
                            <label className="admin-label">Subtitle</label>
                            <input className="admin-input w-full" value={editing.subtitle}
                                onChange={e => updateField('subtitle', e.target.value)} />
                        </div>
                        <div>
                            <label className="admin-label">Tagline</label>
                            <input className="admin-input w-full" value={editing.tagline}
                                onChange={e => updateField('tagline', e.target.value)} />
                        </div>
                        <div>
                            <label className="admin-label">Quote</label>
                            <input className="admin-input w-full" value={editing.quote}
                                onChange={e => updateField('quote', e.target.value)} />
                        </div>
                    </div>

                    <div className="admin-card space-y-4">
                        <h2 className="text-sm font-semibold text-text-primary uppercase tracking-wider">Background Image</h2>
                        <div>
                            <label className="admin-label">Image URL *</label>
                            <input className="admin-input w-full" value={editing.bg_image_url}
                                onChange={e => updateField('bg_image_url', e.target.value)} required />
                        </div>
                        <div>
                            <label className="admin-label">Image Alt Text</label>
                            <input className="admin-input w-full" value={editing.bg_image_alt}
                                onChange={e => updateField('bg_image_alt', e.target.value)} />
                        </div>
                    </div>

                    <div className="admin-card space-y-4">
                        <h2 className="text-sm font-semibold text-text-primary uppercase tracking-wider">Call to Action</h2>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="admin-label">Primary Button Text</label>
                                <input className="admin-input w-full" value={editing.cta_primary_text}
                                    onChange={e => updateField('cta_primary_text', e.target.value)} />
                            </div>
                            <div>
                                <label className="admin-label">Primary Button Link</label>
                                <input className="admin-input w-full" value={editing.cta_primary_link}
                                    onChange={e => updateField('cta_primary_link', e.target.value)} />
                            </div>
                            <div>
                                <label className="admin-label">Secondary Button Text</label>
                                <input className="admin-input w-full" value={editing.cta_secondary_text}
                                    onChange={e => updateField('cta_secondary_text', e.target.value)} />
                            </div>
                            <div>
                                <label className="admin-label">Secondary Button Link</label>
                                <input className="admin-input w-full" value={editing.cta_secondary_link}
                                    onChange={e => updateField('cta_secondary_link', e.target.value)} />
                            </div>
                        </div>
                    </div>

                    <div className="admin-card">
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={editing.is_active}
                                onChange={e => updateField('is_active', e.target.checked)}
                                className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                            />
                            <span className="text-sm font-medium text-text-primary">Active</span>
                            <span className="text-xs text-text-muted">— Only active heroes are shown on the consumer site</span>
                        </label>
                    </div>

                    <div className="flex items-center gap-3">
                        <button type="submit" disabled={saving} className="btn-admin btn-admin-primary disabled:opacity-50">
                            {saving ? 'Saving...' : 'Save Hero'}
                        </button>
                        <button type="button" onClick={() => setEditing(null)} className="btn-admin btn-admin-secondary">
                            Cancel
                        </button>
                    </div>
                </form>
            )}
        </div>
    );
}
