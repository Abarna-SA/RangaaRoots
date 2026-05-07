'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useApi } from '@/hooks/useApi';
import toast from 'react-hot-toast';

interface PageSection {
    id: string;
    section_key: string;
    title: string;
    subtitle: string;
    label: string;
    config: Record<string, unknown>;
    bg_image_url: string | null;
    bg_image_alt: string;
    is_active: boolean;
    display_order: number;
}

export default function SectionsEditorPage() {
    const { get, put } = useApi();
    const [sections, setSections] = useState<PageSection[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [editing, setEditing] = useState<PageSection | null>(null);
    const [jsonStr, setJsonStr] = useState('{}');

    useEffect(() => {
        async function load() {
            const res = await get<PageSection[]>('/api/v1/sections');
            if (res.success && res.data) setSections(res.data);
            setLoading(false);
        }
        load();
    }, [get]);

    function startEdit(section: PageSection) {
        setEditing({ ...section });
        setJsonStr(JSON.stringify(section.config || {}, null, 2));
    }

    function updateField<K extends keyof PageSection>(key: K, value: PageSection[K]) {
        if (editing) setEditing({ ...editing, [key]: value });
    }

    async function handleSave(e: FormEvent) {
        e.preventDefault();
        if (!editing) return;

        // Validate JSON config
        let parsedConfig: Record<string, unknown> = {};
        try {
            parsedConfig = JSON.parse(jsonStr);
        } catch {
            toast.error('Invalid JSON in config field');
            return;
        }

        setSaving(true);
        const res = await put(`/api/v1/sections/${editing.section_key}`, {
            title: editing.title,
            subtitle: editing.subtitle,
            label: editing.label,
            config: parsedConfig,
            bg_image_url: editing.bg_image_url || null,
            bg_image_alt: editing.bg_image_alt,
            is_active: editing.is_active,
        });

        setSaving(false);
        if (res.success) {
            toast.success('Section saved!');
            setSections(prev => prev.map(s => s.section_key === editing.section_key ? { ...editing, config: parsedConfig } : s));
            setEditing(null);
        } else {
            toast.error('Failed to save');
        }
    }

    // Human-readable section names
    const sectionNames: Record<string, string> = {
        trust_bar: '🛡️ Trust Bar',
        heritage_block: '🏛️ Heritage Block',
        why_choose_us: '✨ Why Choose Us',
        join_community: '💬 Join Community',
        testimonials_section: '⭐ Testimonials Config',
    };

    if (loading) {
        return (
            <div className="p-8">
                <div className="animate-pulse space-y-4">
                    <div className="h-8 bg-surface-hover rounded w-48" />
                    {[1,2,3].map(i => <div key={i} className="admin-card h-24 bg-surface-hover rounded" />)}
                </div>
            </div>
        );
    }

    return (
        <div className="p-8 max-w-3xl">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-text-primary">Page Sections</h1>
                <p className="text-sm text-text-secondary mt-1">Configure individual sections of your homepage</p>
            </div>

            {/* Section List */}
            {!editing && (
                <div className="space-y-3">
                    {sections.length === 0 && (
                        <div className="admin-card text-center py-12 text-text-muted">
                            <p className="text-lg mb-2">No page sections configured</p>
                            <p className="text-sm">Sections will appear after running the database seed</p>
                        </div>
                    )}
                    {sections.map(section => (
                        <div key={section.id} className="admin-card">
                            <div className="flex items-start justify-between">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <h3 className="font-semibold text-text-primary">
                                            {sectionNames[section.section_key] || section.section_key}
                                        </h3>
                                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                                            section.is_active 
                                                ? 'bg-success/10 text-success' 
                                                : 'bg-text-muted/10 text-text-muted'
                                        }`}>
                                            {section.is_active ? 'Active' : 'Hidden'}
                                        </span>
                                    </div>
                                    <p className="text-sm text-text-secondary">{section.title || '(no title set)'}</p>
                                    <p className="text-xs text-text-muted mt-0.5 font-mono">{section.section_key}</p>
                                </div>
                                <button
                                    onClick={() => startEdit(section)}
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
                        <h2 className="text-sm font-semibold text-text-primary uppercase tracking-wider">
                            {sectionNames[editing.section_key] || editing.section_key}
                        </h2>
                        <div>
                            <label className="admin-label">Section Title</label>
                            <input className="admin-input w-full" value={editing.title}
                                onChange={e => updateField('title', e.target.value)} />
                        </div>
                        <div>
                            <label className="admin-label">Subtitle</label>
                            <input className="admin-input w-full" value={editing.subtitle}
                                onChange={e => updateField('subtitle', e.target.value)} />
                        </div>
                        <div>
                            <label className="admin-label">Label / Badge Text</label>
                            <input className="admin-input w-full" value={editing.label}
                                onChange={e => updateField('label', e.target.value)} />
                        </div>
                    </div>

                    <div className="admin-card space-y-4">
                        <h2 className="text-sm font-semibold text-text-primary uppercase tracking-wider">Background Image</h2>
                        <div>
                            <label className="admin-label">Image URL</label>
                            <input className="admin-input w-full" value={editing.bg_image_url || ''}
                                onChange={e => updateField('bg_image_url', e.target.value || null)} />
                        </div>
                        <div>
                            <label className="admin-label">Alt Text</label>
                            <input className="admin-input w-full" value={editing.bg_image_alt}
                                onChange={e => updateField('bg_image_alt', e.target.value)} />
                        </div>
                    </div>

                    <div className="admin-card space-y-4">
                        <h2 className="text-sm font-semibold text-text-primary uppercase tracking-wider">
                            Advanced Config (JSON)
                        </h2>
                        <p className="text-xs text-text-muted">
                            Section-specific configuration. Only edit if you understand the JSON structure.
                        </p>
                        <textarea
                            className="admin-input w-full font-mono text-xs"
                            rows={10}
                            value={jsonStr}
                            onChange={e => setJsonStr(e.target.value)}
                        />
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
                            <span className="text-xs text-text-muted">— Toggle section visibility</span>
                        </label>
                    </div>

                    <div className="flex items-center gap-3">
                        <button type="submit" disabled={saving} className="btn-admin btn-admin-primary disabled:opacity-50">
                            {saving ? 'Saving...' : 'Save Section'}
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
