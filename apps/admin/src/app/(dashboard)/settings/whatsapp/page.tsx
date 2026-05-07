'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useApi } from '@/hooks/useApi';
import toast from 'react-hot-toast';
import type { WhatsAppConfig } from '@rangaa/shared';

interface ExtendedWhatsAppConfig extends WhatsAppConfig {
    welcome_message?: string;
    cta_heading?: string;
    cta_subheading?: string;
    cta_button_text?: string;
    group_member_count?: string;
    group_welcome_message?: string;
}

export default function WhatsAppSettingsPage() {
    const { get, put } = useApi();
    const [config, setConfig] = useState<ExtendedWhatsAppConfig | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        async function load() {
            const res = await get<ExtendedWhatsAppConfig>('/api/v1/settings/whatsapp');
            if (res.success) setConfig(res.data);
            setLoading(false);
        }
        load();
    }, [get]);

    function update<K extends keyof ExtendedWhatsAppConfig>(key: K, value: ExtendedWhatsAppConfig[K]) {
        setConfig(p => p ? { ...p, [key]: value } : p);
    }

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        if (!config) return;
        setSaving(true);
        const res = await put('/api/v1/settings/whatsapp', {
            phone_number: config.phone_number,
            group_link: config.group_link || null,
            floating_button_enabled: config.floating_button_enabled,
            order_message_template: config.order_message_template,
            welcome_message: config.welcome_message,
            cta_heading: config.cta_heading,
            cta_subheading: config.cta_subheading,
            cta_button_text: config.cta_button_text,
            group_member_count: config.group_member_count,
            group_welcome_message: config.group_welcome_message,
        });
        setSaving(false);
        if (res.success) toast.success('WhatsApp config saved!');
        else toast.error('Failed');
    }

    if (loading) {
        return (
            <div className="p-4 md:p-8">
                <div className="animate-pulse space-y-4">
                    <div className="h-8 bg-surface-hover rounded w-48" />
                    <div className="admin-card space-y-4">
                        {[1,2,3,4].map(i => (
                            <div key={i} className="space-y-2">
                                <div className="h-4 bg-surface-hover rounded w-24" />
                                <div className="h-10 bg-surface-hover rounded w-full" />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 max-w-2xl w-full">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-text-primary">WhatsApp Config</h1>
                <p className="text-sm text-text-secondary mt-1">Configure WhatsApp integration for ordering and community</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Core Settings */}
                <div className="admin-card space-y-4">
                    <h2 className="text-sm font-semibold text-text-primary uppercase tracking-wider">Core Settings</h2>
                    <div>
                        <label className="admin-label block mb-1">Phone Number *</label>
                        <input className="admin-input w-full" value={config?.phone_number || ''} placeholder="918610787151"
                            onChange={e => update('phone_number', e.target.value)} required />
                        <p className="text-xs text-text-muted mt-1">Country code + number, no spaces or +</p>
                    </div>
                    <div>
                        <label className="admin-label block mb-1">Group Link</label>
                        <input className="admin-input w-full" value={config?.group_link || ''} placeholder="https://chat.whatsapp.com/..."
                            onChange={e => update('group_link', e.target.value)} />
                    </div>
                    <div>
                        <label className="admin-label block mb-1">Order Message Template</label>
                        <textarea className="admin-input w-full h-20 whitespace-pre-wrap" value={config?.order_message_template || ''}
                            onChange={e => update('order_message_template', e.target.value)} />
                        <p className="text-xs text-text-muted mt-1">Variables: {'{product}'}, {'{variant}'}</p>
                    </div>
                    <label className="flex items-center gap-2 cursor-pointer mt-2">
                        <input type="checkbox" checked={config?.floating_button_enabled ?? true} className="admin-checkbox flex-shrink-0"
                            onChange={e => update('floating_button_enabled', e.target.checked)} />
                        <span className="text-sm text-text-secondary">Show floating WhatsApp button on consumer site</span>
                    </label>
                </div>

                {/* Consumer CTA Bar */}
                <div className="admin-card space-y-4">
                    <h2 className="text-sm font-semibold text-text-primary uppercase tracking-wider">Desktop CTA Bar</h2>
                    <p className="text-xs text-text-muted">The sticky bottom bar shown on desktop screens</p>
                    <div>
                        <label className="admin-label block mb-1">Welcome Message</label>
                        <input className="admin-input w-full" value={config?.welcome_message || ''}
                            onChange={e => update('welcome_message', e.target.value)}
                            placeholder="Hi! I'm interested in Rangaa Roots products." />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="admin-label block mb-1">CTA Heading</label>
                            <input className="admin-input w-full" value={config?.cta_heading || ''}
                                onChange={e => update('cta_heading', e.target.value)}
                                placeholder="Have questions?" />
                        </div>
                        <div>
                            <label className="admin-label block mb-1">CTA Subheading</label>
                            <input className="admin-input w-full" value={config?.cta_subheading || ''}
                                onChange={e => update('cta_subheading', e.target.value)}
                                placeholder="Talk to us on WhatsApp" />
                        </div>
                    </div>
                    <div>
                        <label className="admin-label block mb-1">CTA Button Text</label>
                        <input className="admin-input w-full" value={config?.cta_button_text || ''}
                            onChange={e => update('cta_button_text', e.target.value)}
                            placeholder="Get in Touch" />
                    </div>
                </div>

                {/* Community Section */}
                <div className="admin-card space-y-4">
                    <h2 className="text-sm font-semibold text-text-primary uppercase tracking-wider">Community Section</h2>
                    <p className="text-xs text-text-muted">Controls the &quot;Join Community&quot; section on the homepage</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="admin-label block mb-1">Member Count Display</label>
                            <input className="admin-input w-full" value={config?.group_member_count || ''}
                                onChange={e => update('group_member_count', e.target.value)}
                                placeholder="2,500+" />
                        </div>
                        <div>
                            <label className="admin-label block mb-1">Community Welcome Message</label>
                            <input className="admin-input w-full" value={config?.group_welcome_message || ''}
                                onChange={e => update('group_welcome_message', e.target.value)}
                                placeholder="Hi! I want to join the Rangaa Roots community" />
                        </div>
                    </div>
                </div>

                <div className="pt-2">
                    <button type="submit" disabled={saving} className="btn-admin btn-admin-primary w-full md:w-auto disabled:opacity-50">
                        {saving ? 'Saving...' : 'Save Configuration'}
                    </button>
                </div>
            </form>
        </div>
    );
}
