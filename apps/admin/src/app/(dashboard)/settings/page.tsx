'use client';

import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { useApi } from '@/hooks/useApi';
import ImageUpload from '@/components/ImageUpload';
import { STORAGE_BUCKETS } from '@rangaa/shared';

type ValueType = 'text' | 'url' | 'email' | 'phone' | 'json' | 'number' | 'boolean' | 'color';

interface ConfigRow {
    id: string;
    key: string;
    value: string;
    value_type: ValueType;
    group_name: string;
    label: string;
    description: string;
    display_order: number;
    is_required: boolean;
}

type NewSettingForm = {
    key: string;
    label: string;
    group_name: string;
    value_type: ValueType;
    value: string;
    description: string;
    display_order: number;
    is_required: boolean;
};

const groupOrder = ['brand', 'header', 'navigation', 'seo', 'contact', 'social', 'footer'];

const groupMeta: Record<string, { label: string; description: string; icon: string; tone: string }> = {
    brand: {
        label: 'Brand',
        description: 'Brand name, logo, favicon, tagline, and footer identity.',
        icon: 'M11.48 3.499a.562.562 0 011.04 0l2.125 5.111 5.518.442c.499.04.701.663.321.988l-4.204 3.602 1.285 5.385a.562.562 0 01-.84.61L12 16.75l-4.725 2.887a.562.562 0 01-.84-.61l1.285-5.385-4.204-3.602a.562.562 0 01.321-.988l5.518-.442 2.125-5.111z',
        tone: 'primary',
    },
    header: {
        label: 'Header',
        description: 'Consumer header visibility controls for menus, language, theme, and contact link.',
        icon: 'M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5',
        tone: 'success',
    },
    navigation: {
        label: 'Navigation',
        description: 'Dropdown links shown under story and quality menus.',
        icon: 'M4.5 6.75h15M4.5 12h15M4.5 17.25h9',
        tone: 'info',
    },
    seo: {
        label: 'SEO',
        description: 'Metadata, keywords, and social share image.',
        icon: 'M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z',
        tone: 'info',
    },
    contact: {
        label: 'Contact',
        description: 'Business phone, email, and public address.',
        icon: 'M3.75 5.25A2.25 2.25 0 016 3h2.25l1.5 4.5-1.5.75a12.75 12.75 0 006 6l.75-1.5 4.5 1.5V18a2.25 2.25 0 01-2.25 2.25H15C8.787 20.25 3.75 15.213 3.75 9V5.25z',
        tone: 'success',
    },
    social: {
        label: 'Social',
        description: 'Social profile links shown in the footer.',
        icon: 'M7.5 8.25h9m-9 3.75h9m-9 3.75h5.25M5.25 3.75h13.5A2.25 2.25 0 0121 6v12a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 18V6a2.25 2.25 0 012.25-2.25z',
        tone: 'warning',
    },
    footer: {
        label: 'Footer',
        description: 'Footer copy and company links.',
        icon: 'M4.5 6.75h15M4.5 12h15M4.5 17.25h9',
        tone: 'primary',
    },
};

const valueTypes: ValueType[] = ['text', 'url', 'email', 'phone', 'json', 'number', 'boolean', 'color'];

const initialNewSetting: NewSettingForm = {
    key: '',
    label: '',
    group_name: 'brand',
    value_type: 'text',
    value: '',
    description: '',
    display_order: 0,
    is_required: false,
};

function getToneClass(tone: string) {
    if (tone === 'info') return 'bg-info/10 text-info ring-info/15';
    if (tone === 'success') return 'bg-success/10 text-success ring-success/15';
    if (tone === 'warning') return 'bg-warning/10 text-warning ring-warning/15';
    return 'bg-primary/10 text-primary ring-primary/15';
}

function normalizeKey(value: string) {
    return value.toLowerCase().replace(/[^a-z0-9_ ]/g, '').trim().replace(/\s+/g, '_');
}

function isImageLikeSetting(config: Pick<ConfigRow, 'key' | 'value_type'>) {
    return config.value_type === 'url' && (config.key.includes('logo') || config.key.includes('image') || config.key.includes('avatar'));
}

function sortGroups(groups: string[]) {
    return [...groups].sort((a, b) => {
        const aIndex = groupOrder.indexOf(a);
        const bIndex = groupOrder.indexOf(b);
        if (aIndex !== -1 || bIndex !== -1) {
            if (aIndex === -1) return 1;
            if (bIndex === -1) return -1;
            return aIndex - bIndex;
        }
        return a.localeCompare(b);
    });
}

type MenuLink = {
    label?: string;
    href?: string;
    icon?: string;
};

function parseJsonArray<T>(value: string): T[] {
    try {
        const parsed = JSON.parse(value || '[]');
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function stringifyJsonArray(value: unknown[]) {
    return JSON.stringify(value);
}

function isMenuLinkSetting(config: ConfigRow) {
    return config.value_type === 'json' && config.key.includes('links');
}

function isKeywordSetting(config: ConfigRow) {
    return config.value_type === 'json' && config.key.includes('keywords');
}

export default function SettingsPage() {
    const { get, put, post } = useApi();
    const [configs, setConfigs] = useState<ConfigRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [creating, setCreating] = useState(false);
    const [showAddPanel, setShowAddPanel] = useState(false);
    const [groupMenuOpen, setGroupMenuOpen] = useState(false);
    const [activeGroup, setActiveGroup] = useState('brand');
    const [newSetting, setNewSetting] = useState<NewSettingForm>(initialNewSetting);

    const loadConfigs = useCallback(async () => {
        setLoading(true);
        const res = await get<ConfigRow[]>('/api/v1/config/admin/all');
        if (res.success && Array.isArray(res.data)) {
            setConfigs(res.data);
            if (res.data.length > 0 && !res.data.some(config => config.group_name === activeGroup)) {
                setActiveGroup(res.data[0].group_name);
            }
        }
        setLoading(false);
    }, [activeGroup, get]);

    useEffect(() => {
        void Promise.resolve().then(loadConfigs);
    }, [loadConfigs]);

    function updateValue(key: string, value: string) {
        setConfigs(prev => prev.map(config => config.key === key ? { ...config, value } : config));
    }

    function updateMenuLink(config: ConfigRow, index: number, field: keyof MenuLink, value: string) {
        const links = parseJsonArray<MenuLink>(config.value);
        const next = links.map((link, linkIndex) => linkIndex === index ? { ...link, [field]: value } : link);
        updateValue(config.key, stringifyJsonArray(next));
    }

    function addMenuLink(config: ConfigRow) {
        const links = parseJsonArray<MenuLink>(config.value);
        updateValue(config.key, stringifyJsonArray([...links, { label: '', href: '', icon: '' }]));
    }

    function removeMenuLink(config: ConfigRow, index: number) {
        const links = parseJsonArray<MenuLink>(config.value);
        updateValue(config.key, stringifyJsonArray(links.filter((_, linkIndex) => linkIndex !== index)));
    }

    function updateKeywords(config: ConfigRow, value: string) {
        const keywords = value.split(',').map(keyword => keyword.trim()).filter(Boolean);
        updateValue(config.key, stringifyJsonArray(keywords));
    }

    function updateNewSetting<K extends keyof NewSettingForm>(field: K, value: NewSettingForm[K]) {
        setNewSetting(prev => {
            const next = { ...prev, [field]: value };
            if (field === 'label' && !prev.key) next.key = normalizeKey(String(value));
            return next;
        });
    }

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setSaving(true);

        const groupConfigs = configs.filter(config => config.group_name === activeGroup);
        const updates = groupConfigs.map(config => ({ key: config.key, value: config.value }));

        const res = await put('/api/v1/config', { updates });
        setSaving(false);
        if (res.success) toast.success('Settings saved');
        else toast.error(res.message || 'Failed to save settings');
    }

    async function handleCreateSetting(e: FormEvent) {
        e.preventDefault();
        setCreating(true);

        const payload = {
            ...newSetting,
            key: normalizeKey(newSetting.key),
            group_name: newSetting.group_name || activeGroup,
        };

        const res = await post<ConfigRow>('/api/v1/config', payload);
        setCreating(false);
        if (res.success) {
            toast.success('Setting created');
            setShowAddPanel(false);
            setNewSetting({ ...initialNewSetting, group_name: payload.group_name, display_order: configs.length });
            await loadConfigs();
            setActiveGroup(payload.group_name);
        } else {
            toast.error(res.message || 'Failed to create setting');
        }
    }

    const groups = useMemo(() => {
        const unique = Array.from(new Set(configs.map(config => config.group_name)));
        if (!unique.includes(newSetting.group_name)) unique.push(newSetting.group_name);
        return sortGroups(unique);
    }, [configs, newSetting.group_name]);

    const groupConfigs = useMemo(
        () => configs.filter(config => config.group_name === activeGroup).sort((a, b) => a.display_order - b.display_order),
        [activeGroup, configs]
    );
    const activeGroupMeta = groupMeta[activeGroup] || {
        label: activeGroup,
        description: 'Custom storefront configuration values.',
        icon: 'M4.5 6.75h15M4.5 12h15M4.5 17.25h15',
        tone: 'primary',
    };

    const stats = useMemo(() => {
        const required = configs.filter(config => config.is_required).length;
        const publicControls = configs.filter(config => config.group_name === 'header' || config.group_name === 'navigation').length;
        return [
            { label: 'Settings', value: configs.length, detail: `${groups.length} groups`, tone: 'primary' },
            { label: 'Required', value: required, detail: 'Critical keys', tone: 'warning' },
            { label: 'Storefront', value: publicControls, detail: 'Public controls', tone: 'info' },
            { label: 'Editing', value: groupConfigs.length, detail: activeGroup, tone: 'success' },
        ];
    }, [activeGroup, configs, groupConfigs.length, groups.length]);

    if (loading) {
        return (
            <div className="mx-auto w-full max-w-[1500px] px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
                <div className="grid gap-4 xl:grid-cols-4">
                    {Array.from({ length: 4 }).map((_, index) => (
                        <div key={index} className="h-36 animate-pulse rounded-2xl border border-border bg-surface/60" />
                    ))}
                </div>
                <div className="mt-4 h-96 animate-pulse rounded-2xl border border-border bg-surface/60" />
            </div>
        );
    }

    return (
        <div className="mx-auto w-full max-w-[1500px] px-4 py-5 pb-24 sm:px-6 lg:px-8 lg:py-8">
            <div className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">Site Settings</h1>
                    <p className="mt-2 max-w-2xl text-sm text-text-secondary">
                        Configure brand, SEO, contact, navigation, and custom storefront keys from one controlled workspace.
                    </p>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                    <button onClick={() => void loadConfigs()} className="btn-admin btn-admin-secondary justify-center">Refresh</button>
                    <button onClick={() => {
                        setNewSetting({ ...initialNewSetting, group_name: activeGroup, display_order: groupConfigs.length });
                        setShowAddPanel(true);
                    }} className="btn-admin btn-admin-primary justify-center">
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 4.5v15m7.5-7.5h-15" />
                        </svg>
                        Add Setting
                    </button>
                </div>
            </div>

            <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
                {stats.map(stat => (
                    <div key={stat.label} className="stat-card">
                        <div className="mb-4 flex items-center justify-between gap-3">
                            <span className="stat-label">{stat.label}</span>
                            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1 ${getToneClass(stat.tone)}`}>
                                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 12h6m-6 4h6m2.25 4.25H6.75A2.25 2.25 0 014.5 18V6a2.25 2.25 0 012.25-2.25h7.5L19.5 9v9A2.25 2.25 0 0117.25 20.25z" />
                                </svg>
                            </span>
                        </div>
                        <p className="stat-value">{stat.value}</p>
                        <p className="mt-3 text-xs text-text-muted">{stat.detail}</p>
                    </div>
                ))}
            </section>

            {showAddPanel && (
                <section className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
                    <form onSubmit={handleCreateSetting} className="admin-panel overflow-hidden">
                        <div className="border-b border-border px-4 py-4 sm:px-5">
                            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">Add Site Setting</p>
                            <h2 className="mt-1 text-lg font-semibold text-text-primary">Create a new storefront config key</h2>
                        </div>
                        <div className="grid gap-5 p-4 sm:p-5 lg:grid-cols-2">
                            <div>
                                <label className="admin-label">Label *</label>
                                <input className="admin-input w-full" required value={newSetting.label} onChange={e => updateNewSetting('label', e.target.value)} placeholder="e.g. Instagram URL" />
                            </div>
                            <div>
                                <label className="admin-label">Key *</label>
                                <input className="admin-input w-full font-mono" required value={newSetting.key} onChange={e => updateNewSetting('key', normalizeKey(e.target.value))} placeholder="instagram_url" />
                            </div>
                            <div>
                                <label className="admin-label">Group</label>
                                <input className="admin-input w-full" value={newSetting.group_name} onChange={e => updateNewSetting('group_name', normalizeKey(e.target.value))} placeholder="brand" />
                            </div>
                            <div>
                                <label className="admin-label">Value Type</label>
                                <select className="admin-input w-full" value={newSetting.value_type} onChange={e => updateNewSetting('value_type', e.target.value as ValueType)}>
                                    {valueTypes.map(type => <option key={type} value={type}>{type}</option>)}
                                </select>
                            </div>
                            <div className="lg:col-span-2">
                                <label className="admin-label">Value</label>
                                {newSetting.value_type === 'json' ? (
                                    <textarea className="admin-input min-h-28 w-full font-mono text-xs" value={newSetting.value} onChange={e => updateNewSetting('value', e.target.value)} placeholder='{"enabled": true}' />
                                ) : isImageLikeSetting({ key: newSetting.key, value_type: newSetting.value_type }) ? (
                                    <ImageUpload
                                        label="Setting Image"
                                        value={newSetting.value}
                                        onChange={url => updateNewSetting('value', url)}
                                    />
                                ) : (
                                    <input className="admin-input w-full" type={newSetting.value_type === 'email' ? 'email' : newSetting.value_type === 'url' ? 'url' : newSetting.value_type === 'number' ? 'number' : 'text'} value={newSetting.value} onChange={e => updateNewSetting('value', e.target.value)} />
                                )}
                            </div>
                            <div className="lg:col-span-2">
                                <label className="admin-label">Description</label>
                                <textarea className="admin-input min-h-24 w-full resize-y" value={newSetting.description} onChange={e => updateNewSetting('description', e.target.value)} placeholder="Short admin-facing explanation for this setting." />
                            </div>
                            <div>
                                <label className="admin-label">Display Order</label>
                                <input type="number" className="admin-input w-full" value={newSetting.display_order} onChange={e => updateNewSetting('display_order', parseInt(e.target.value) || 0)} />
                            </div>
                            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-background/40 p-3">
                                <input type="checkbox" className="admin-checkbox h-5 w-5" checked={newSetting.is_required} onChange={e => updateNewSetting('is_required', e.target.checked)} />
                                <div>
                                    <span className="block text-sm font-semibold text-text-primary">Required</span>
                                    <span className="block text-xs text-text-muted">Mark as critical config</span>
                                </div>
                            </label>
                            <div className="lg:col-span-2 flex flex-col gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
                                <button type="button" onClick={() => setShowAddPanel(false)} className="btn-admin btn-admin-secondary justify-center">Cancel</button>
                                <button type="submit" disabled={creating} className="btn-admin btn-admin-primary justify-center disabled:opacity-50">{creating ? 'Creating...' : 'Create Setting'}</button>
                            </div>
                        </div>
                    </form>

                    <aside className="admin-panel overflow-hidden xl:sticky xl:top-24 xl:self-start">
                        <div className="border-b border-border px-4 py-4">
                            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">Preview</p>
                            <h2 className="mt-1 text-lg font-semibold text-text-primary">Config key</h2>
                        </div>
                        <div className="p-4">
                            <div className="rounded-2xl border border-border bg-background/40 p-4">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <p className="truncate text-base font-semibold text-text-primary">{newSetting.label || 'Setting label'}</p>
                                        <p className="mt-1 truncate font-mono text-xs text-primary">{normalizeKey(newSetting.key) || 'setting_key'}</p>
                                    </div>
                                    <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">Ready to save</span>
                                </div>
                                <p className="mt-4 line-clamp-3 text-sm leading-5 text-text-secondary">{newSetting.description || 'Description appears here.'}</p>
                                <div className="mt-4 rounded-xl border border-border bg-background-secondary/70 p-3">
                                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-text-muted">Preview value</p>
                                    <p className="mt-1 break-words font-mono text-xs text-text-primary">{newSetting.value || '-'}</p>
                                </div>
                            </div>
                        </div>
                    </aside>
                </section>
            )}

            <section className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[280px_minmax(0,1fr)]">
                <div className="admin-panel p-4 xl:hidden">
                    <label htmlFor="settings-group-mobile" className="admin-label">Settings Group</label>
                    <div className="mt-2 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                        <div className="relative">
                            <button
                                id="settings-group-mobile"
                                type="button"
                                onClick={() => setGroupMenuOpen(open => !open)}
                                onBlur={() => window.setTimeout(() => setGroupMenuOpen(false), 120)}
                                className="admin-input flex min-h-12 w-full items-center justify-between gap-3 text-left"
                                aria-haspopup="listbox"
                                aria-expanded={groupMenuOpen}
                            >
                                <span className="flex min-w-0 items-center gap-3">
                                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ring-1 ${getToneClass(activeGroupMeta.tone)}`}>
                                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d={activeGroupMeta.icon} />
                                        </svg>
                                    </span>
                                    <span className="min-w-0">
                                        <span className="block truncate text-sm font-semibold text-text-primary">{activeGroupMeta.label}</span>
                                        <span className="block truncate text-xs text-text-muted">{groupConfigs.length} settings</span>
                                    </span>
                                </span>
                                <svg className={`h-4 w-4 shrink-0 text-text-muted transition-transform ${groupMenuOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M6 9l6 6 6-6" />
                                </svg>
                            </button>
                            {groupMenuOpen && (
                                <div className="absolute left-0 right-0 z-30 mt-2 max-h-80 overflow-y-auto rounded-xl border border-border bg-background-secondary p-1 shadow-2xl shadow-black/40" role="listbox">
                                {groups.map(group => {
                                    const meta = groupMeta[group] || { label: group, description: 'Custom site configuration group.', icon: 'M4.5 6.75h15M4.5 12h15M4.5 17.25h15', tone: 'primary' };
                                    const count = configs.filter(config => config.group_name === group).length;
                                    return (
                                        <button
                                            key={group}
                                            type="button"
                                            role="option"
                                            aria-selected={activeGroup === group}
                                            onMouseDown={event => event.preventDefault()}
                                            onClick={() => {
                                                setActiveGroup(group);
                                                setGroupMenuOpen(false);
                                            }}
                                            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                                                activeGroup === group
                                                    ? 'bg-primary text-white'
                                                    : 'text-text-secondary hover:bg-surface hover:text-text-primary'
                                            }`}
                                        >
                                            <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ring-1 ${
                                                activeGroup === group ? 'bg-white/15 text-white ring-white/20' : getToneClass(meta.tone)
                                            }`}>
                                                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d={meta.icon} />
                                                </svg>
                                            </span>
                                            <span className="min-w-0 flex-1">
                                                <span className="block truncate text-sm font-semibold">{meta.label}</span>
                                                <span className={`block truncate text-xs ${activeGroup === group ? 'text-white/75' : 'text-text-muted'}`}>{count} settings</span>
                                            </span>
                                        </button>
                                    );
                                })}
                                </div>
                            )}
                        </div>
                        <div className="flex items-center gap-3 rounded-xl border border-border bg-background/40 px-3 py-2">
                            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ring-1 ${getToneClass(activeGroupMeta.tone)}`}>
                                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d={activeGroupMeta.icon} />
                                </svg>
                            </span>
                            <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-text-primary">{activeGroupMeta.label}</p>
                                <p className="truncate text-xs text-text-muted">{groupConfigs.length} settings</p>
                            </div>
                        </div>
                    </div>
                </div>

                <aside className="admin-panel hidden p-3 xl:sticky xl:top-24 xl:block xl:self-start">
                    <p className="px-2 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">Groups</p>
                    <div className="mt-1 space-y-1">
                        {groups.map(group => {
                            const meta = groupMeta[group] || { label: group, description: 'Custom site configuration group.', icon: 'M4.5 6.75h15M4.5 12h15M4.5 17.25h15', tone: 'primary' };
                            const count = configs.filter(config => config.group_name === group).length;
                            return (
                                <button
                                    key={group}
                                    onClick={() => setActiveGroup(group)}
                                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-all ${
                                        activeGroup === group ? 'bg-primary/10 text-text-primary ring-1 ring-primary/25' : 'text-text-secondary hover:bg-surface hover:text-text-primary'
                                    }`}
                                >
                                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ring-1 ${getToneClass(meta.tone)}`}>
                                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d={meta.icon} />
                                        </svg>
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate text-sm font-semibold">{meta.label}</span>
                                        <span className="line-clamp-1 text-xs text-text-muted">{count} settings</span>
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </aside>

                <form onSubmit={handleSubmit} className="admin-panel overflow-hidden">
                    <div className="border-b border-border px-4 py-4 sm:px-5">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">Editing Group</p>
                                <h2 className="mt-1 text-lg font-semibold text-text-primary">{activeGroupMeta.label}</h2>
                                <p className="mt-1 max-w-2xl text-sm text-text-muted">{activeGroupMeta.description}</p>
                            </div>
                            <div className="flex flex-col gap-2 sm:flex-row">
                                {activeGroup === 'brand' && (
                                    <Link href="/settings/whatsapp" className="btn-admin btn-admin-secondary justify-center">
                                        WhatsApp Config
                                    </Link>
                                )}
                                <button type="submit" disabled={saving} className="btn-admin btn-admin-primary justify-center disabled:opacity-50">
                                    {saving ? 'Saving...' : 'Save Group'}
                                </button>
                            </div>
                        </div>
                    </div>

                    {activeGroup === 'brand' && (
                        <div className="border-b border-border bg-primary/5 px-4 py-3 sm:px-5">
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <p className="text-sm font-semibold text-text-primary">WhatsApp lives in a dedicated config page</p>
                                    <p className="mt-1 text-xs text-text-muted">Brand handles identity. Phone, group link, CTA copy, and order message are managed separately.</p>
                                </div>
                                <Link href="/settings/whatsapp" className="text-sm font-semibold text-primary hover:text-primary-light">
                                    Open WhatsApp settings
                                </Link>
                            </div>
                        </div>
                    )}

                    {activeGroup === 'header' && (
                        <div className="border-b border-border bg-background/30 px-4 py-3 sm:px-5">
                            <div className="grid gap-2 text-xs text-text-muted sm:grid-cols-3">
                                <p><span className="font-semibold text-text-secondary">Language pill:</span> controls EN/Tamil switch visibility.</p>
                                <p><span className="font-semibold text-text-secondary">Theme toggle:</span> controls dark mode button visibility.</p>
                                <p><span className="font-semibold text-text-secondary">Menus:</span> show/hide header dropdowns without code changes.</p>
                            </div>
                        </div>
                    )}

                    <div className="grid gap-3 p-4 sm:p-5">
                        {groupConfigs.map(config => (
                            <div key={config.key} className="rounded-xl border border-border bg-background/40 p-4">
                                <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                                    <div>
                                        <label className="text-sm font-semibold text-text-primary">
                                            {config.label}
                                            {config.is_required && <span className="ml-1 text-error">*</span>}
                                        </label>
                                        {config.description && <p className="mt-1 text-xs leading-5 text-text-muted">{config.description}</p>}
                                    </div>
                                </div>

                                {isMenuLinkSetting(config) ? (
                                    <div className="space-y-3">
                                        {parseJsonArray<MenuLink>(config.value).map((link, index) => (
                                            <div key={index} className="rounded-xl border border-border bg-background/50 p-3">
                                                <div className="mb-3 flex items-center justify-between gap-3">
                                                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-text-muted">Menu item {index + 1}</p>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeMenuLink(config, index)}
                                                        className="rounded-lg px-2.5 py-1 text-xs font-semibold text-error transition-colors hover:bg-error/10"
                                                    >
                                                        Remove
                                                    </button>
                                                </div>
                                                <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_110px]">
                                                    <div>
                                                        <label className="admin-label">Name</label>
                                                        <input className="admin-input w-full" value={link.label || ''} onChange={e => updateMenuLink(config, index, 'label', e.target.value)} placeholder="Our Journey" />
                                                    </div>
                                                    <div>
                                                        <label className="admin-label">Link</label>
                                                        <input className="admin-input w-full" value={link.href || ''} onChange={e => updateMenuLink(config, index, 'href', e.target.value)} placeholder="#story" />
                                                    </div>
                                                    <div>
                                                        <label className="admin-label">Icon</label>
                                                        <input className="admin-input w-full text-center" value={link.icon || ''} onChange={e => updateMenuLink(config, index, 'icon', e.target.value)} placeholder="-" />
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                        {parseJsonArray<MenuLink>(config.value).length === 0 && (
                                            <div className="rounded-xl border border-dashed border-border bg-background/30 p-4 text-sm text-text-muted">
                                                No menu items added yet.
                                            </div>
                                        )}
                                        <button type="button" onClick={() => addMenuLink(config)} className="btn-admin btn-admin-secondary justify-center">
                                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 4.5v15m7.5-7.5h-15" />
                                            </svg>
                                            Add Menu Item
                                        </button>
                                    </div>
                                ) : isKeywordSetting(config) ? (
                                    <div>
                                        <input
                                            className="admin-input w-full"
                                            value={parseJsonArray<string>(config.value).join(', ')}
                                            onChange={e => updateKeywords(config, e.target.value)}
                                            placeholder="organic, rice, natural"
                                        />
                                        <p className="mt-2 text-xs text-text-muted">Separate each keyword with a comma.</p>
                                    </div>
                                ) : isImageLikeSetting(config) ? (
                                    <div className="grid gap-3 lg:grid-cols-[220px_minmax(0,1fr)] lg:items-end">
                                        <ImageUpload
                                            label={config.key.includes('logo') ? 'Upload Brand Logo' : 'Upload Image'}
                                            value={config.value}
                                            bucket={STORAGE_BUCKETS.ASSETS}
                                            imageClassName={config.key.includes('logo') ? 'object-contain p-3' : 'object-cover'}
                                            onChange={url => updateValue(config.key, url)}
                                        />
                                        <div>
                                            <label className="admin-label">Current image link</label>
                                            <input
                                                className="admin-input w-full"
                                                type="url"
                                                value={config.value}
                                                onChange={e => updateValue(config.key, e.target.value)}
                                                required={config.is_required}
                                                placeholder="Upload an image or paste an image link"
                                            />
                                            <p className="mt-2 text-xs text-text-muted">
                                                Save this group after uploading to publish the image on the storefront.
                                            </p>
                                        </div>
                                    </div>
                                ) : config.value_type === 'boolean' ? (
                                    <div className="grid grid-cols-2 gap-2 sm:w-64">
                                        {[
                                            { value: 'true', label: 'Show' },
                                            { value: 'false', label: 'Hide' },
                                        ].map(option => (
                                            <button
                                                key={option.value}
                                                type="button"
                                                onClick={() => updateValue(config.key, option.value)}
                                                className={`rounded-lg border px-3 py-2 text-sm font-semibold ${
                                                    config.value === option.value ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border bg-background/50 text-text-muted'
                                                }`}
                                            >
                                                {option.label}
                                            </button>
                                        ))}
                                    </div>
                                ) : config.value_type === 'color' ? (
                                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                                        <input
                                            className="h-12 w-full cursor-pointer rounded-xl border border-border bg-background/50 p-1 sm:w-24"
                                            type="color"
                                            value={config.value}
                                            onChange={e => updateValue(config.key, e.target.value)}
                                            required={config.is_required}
                                        />
                                        <input
                                            className="admin-input w-full"
                                            value={config.value}
                                            onChange={e => updateValue(config.key, e.target.value)}
                                            required={config.is_required}
                                        />
                                    </div>
                                ) : (
                                    <input
                                        className="admin-input w-full"
                                        type={config.value_type === 'email' ? 'email' : config.value_type === 'url' ? 'url' : config.value_type === 'number' ? 'number' : 'text'}
                                        value={config.value}
                                        onChange={e => updateValue(config.key, e.target.value)}
                                        required={config.is_required}
                                    />
                                )}
                            </div>
                        ))}
                    </div>
                </form>
            </section>
        </div>
    );
}
