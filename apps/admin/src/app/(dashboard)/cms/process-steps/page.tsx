'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useApi } from '@/hooks/useApi';
import toast from 'react-hot-toast';

interface ProcessStep {
    id: string;
    section_id: string;
    step_number: string;
    title: string;
    description: string;
    image_url: string | null;
    image_alt: string;
    icon: string;
    accent_color: string;
    stat_value: string | null;
    stat_label: string | null;
    display_order: number;
    is_active: boolean;
}

const SECTION_IDS = [
    { id: 'soil_to_soul', label: '🌿 From Soil to Soul (Farm Story)' },
    { id: 'quality_promise', label: '🔬 Quality Promise' },
];

export default function ProcessStepsPage() {
    const { get, put, post, del } = useApi();
    const [steps, setSteps] = useState<ProcessStep[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [activeSection, setActiveSection] = useState('soil_to_soul');
    const [editing, setEditing] = useState<ProcessStep | null>(null);

    useEffect(() => {
        async function load() {
            const res = await get<ProcessStep[]>(`/api/v1/process-steps?section_id=${activeSection}`);
            if (res.success && res.data) setSteps(res.data);
            setLoading(false);
        }
        load();
    }, [get, activeSection]);

    function startEdit(step: ProcessStep) {
        setEditing({ ...step });
    }

    function createNew() {
        setEditing({
            id: '',
            section_id: activeSection,
            step_number: String(steps.length + 1).padStart(2, '0'),
            title: '',
            description: '',
            image_url: null,
            image_alt: '',
            icon: '🌿',
            accent_color: 'from-emerald-500 to-green-600',
            stat_value: null,
            stat_label: null,
            display_order: steps.length,
            is_active: true,
        });
    }

    function updateField<K extends keyof ProcessStep>(key: K, value: ProcessStep[K]) {
        if (editing) setEditing({ ...editing, [key]: value });
    }

    async function handleSave(e: FormEvent) {
        e.preventDefault();
        if (!editing) return;
        setSaving(true);

        if (editing.id) {
            // Update
            const res = await put(`/api/v1/process-steps/${editing.id}`, {
                step_number: editing.step_number,
                title: editing.title,
                description: editing.description,
                image_url: editing.image_url || null,
                image_alt: editing.image_alt,
                icon: editing.icon,
                accent_color: editing.accent_color,
                stat_value: editing.stat_value || null,
                stat_label: editing.stat_label || null,
                is_active: editing.is_active,
            });
            if (res.success) {
                toast.success('Step updated!');
                setSteps(prev => prev.map(s => s.id === editing.id ? editing : s));
            } else {
                toast.error('Failed to update');
            }
        } else {
            // Create
            const res = await post<ProcessStep>('/api/v1/process-steps', {
                section_id: editing.section_id,
                step_number: editing.step_number,
                title: editing.title,
                description: editing.description,
                image_url: editing.image_url || null,
                image_alt: editing.image_alt,
                icon: editing.icon,
                accent_color: editing.accent_color,
                stat_value: editing.stat_value || null,
                stat_label: editing.stat_label || null,
                is_active: editing.is_active,
            });
            if (res.success && res.data) {
                toast.success('Step created!');
                setSteps(prev => [...prev, res.data!]);
            } else {
                toast.error('Failed to create');
            }
        }

        setSaving(false);
        setEditing(null);
    }

    async function handleDelete(id: string) {
        if (!confirm('Delete this step?')) return;
        const res = await del(`/api/v1/process-steps/${id}`);
        if (res.success) {
            toast.success('Step deleted');
            setSteps(prev => prev.filter(s => s.id !== id));
        } else {
            toast.error('Failed to delete');
        }
    }

    const sectionSteps = steps.filter(s => s.section_id === activeSection);

    if (loading) {
        return (
            <div className="p-8">
                <div className="animate-pulse space-y-4">
                    <div className="h-8 bg-surface-hover rounded w-48" />
                    {[1,2,3,4].map(i => <div key={i} className="admin-card h-20 bg-surface-hover rounded" />)}
                </div>
            </div>
        );
    }

    return (
        <div className="p-8 max-w-3xl">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-text-primary">Process Steps</h1>
                <p className="text-sm text-text-secondary mt-1">Manage the step-by-step stories on your homepage</p>
            </div>

            {/* Section Tabs */}
            <div className="flex gap-2 mb-6">
                {SECTION_IDS.map(section => (
                    <button
                        key={section.id}
                        onClick={() => { setActiveSection(section.id); setEditing(null); }}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                            activeSection === section.id
                                ? 'bg-primary text-white shadow-sm'
                                : 'bg-surface-hover text-text-secondary hover:text-text-primary'
                        }`}
                    >
                        {section.label}
                    </button>
                ))}
            </div>

            {/* Steps List */}
            {!editing && (
                <>
                    <div className="space-y-3">
                        {sectionSteps.length === 0 && (
                            <div className="admin-card text-center py-10 text-text-muted">
                                No steps configured for this section yet
                            </div>
                        )}
                        {sectionSteps.map((step) => (
                            <div key={step.id} className="admin-card">
                                <div className="flex items-start justify-between">
                                    <div className="flex items-start gap-3">
                                        <span className="text-2xl">{step.icon}</span>
                                        <div>
                                            <div className="flex items-center gap-2 mb-0.5">
                                                <span className="text-xs font-bold text-text-muted">#{step.step_number}</span>
                                                <h3 className="font-semibold text-text-primary text-sm">{step.title}</h3>
                                                {!step.is_active && (
                                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-text-muted/10 text-text-muted">
                                                        Hidden
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-xs text-text-secondary line-clamp-2">{step.description}</p>
                                            {step.stat_value && (
                                                <p className="text-xs text-primary mt-1 font-medium">{step.stat_value} {step.stat_label}</p>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button onClick={() => startEdit(step)} className="btn-admin btn-admin-secondary text-xs px-3 py-1.5">
                                            Edit
                                        </button>
                                        <button onClick={() => handleDelete(step.id)} className="text-error hover:text-error/80 transition-colors p-1.5">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <button onClick={createNew} className="btn-admin btn-admin-primary mt-4">
                        + Add Step
                    </button>
                </>
            )}

            {/* Edit/Create Form */}
            {editing && (
                <form onSubmit={handleSave} className="space-y-4">
                    <div className="admin-card space-y-4">
                        <h2 className="text-sm font-semibold text-text-primary uppercase tracking-wider">
                            {editing.id ? 'Edit Step' : 'New Step'}
                        </h2>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="admin-label">Step Number</label>
                                <input className="admin-input w-full" value={editing.step_number}
                                    onChange={e => updateField('step_number', e.target.value)} required />
                            </div>
                            <div>
                                <label className="admin-label">Icon (emoji)</label>
                                <input className="admin-input w-full" value={editing.icon}
                                    onChange={e => updateField('icon', e.target.value)} />
                            </div>
                        </div>
                        <div>
                            <label className="admin-label">Title *</label>
                            <input className="admin-input w-full" value={editing.title}
                                onChange={e => updateField('title', e.target.value)} required />
                        </div>
                        <div>
                            <label className="admin-label">Description *</label>
                            <textarea className="admin-input w-full" rows={3} value={editing.description}
                                onChange={e => updateField('description', e.target.value)} required />
                        </div>
                    </div>

                    <div className="admin-card space-y-4">
                        <h2 className="text-sm font-semibold text-text-primary uppercase tracking-wider">Visual</h2>
                        <div>
                            <label className="admin-label">Image URL</label>
                            <input className="admin-input w-full" value={editing.image_url || ''}
                                onChange={e => updateField('image_url', e.target.value || null)} />
                        </div>
                        <div>
                            <label className="admin-label">Image Alt</label>
                            <input className="admin-input w-full" value={editing.image_alt}
                                onChange={e => updateField('image_alt', e.target.value)} />
                        </div>
                        <div>
                            <label className="admin-label">Accent Color (Tailwind gradient)</label>
                            <input className="admin-input w-full font-mono text-xs" value={editing.accent_color}
                                onChange={e => updateField('accent_color', e.target.value)}
                                placeholder="from-emerald-500 to-green-600" />
                        </div>
                    </div>

                    <div className="admin-card space-y-4">
                        <h2 className="text-sm font-semibold text-text-primary uppercase tracking-wider">Stats (optional)</h2>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="admin-label">Stat Value</label>
                                <input className="admin-input w-full" value={editing.stat_value || ''}
                                    onChange={e => updateField('stat_value', e.target.value || null)}
                                    placeholder="e.g. 100+" />
                            </div>
                            <div>
                                <label className="admin-label">Stat Label</label>
                                <input className="admin-input w-full" value={editing.stat_label || ''}
                                    onChange={e => updateField('stat_label', e.target.value || null)}
                                    placeholder="e.g. Farmers" />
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
                        </label>
                    </div>

                    <div className="flex items-center gap-3">
                        <button type="submit" disabled={saving} className="btn-admin btn-admin-primary disabled:opacity-50">
                            {saving ? 'Saving...' : editing.id ? 'Save Step' : 'Create Step'}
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
