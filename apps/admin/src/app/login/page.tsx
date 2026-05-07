'use client';

import Image from 'next/image';
import { useState, type FormEvent } from 'react';
import { useAuth } from '@/providers/AuthProvider';
import { useAdminBrand } from '@/providers/AdminBrandProvider';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
    const { login, isLoading: authLoading } = useAuth();
    const brand = useAdminBrand();
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setError('');
        setLoading(true);

        const result = await login(email, password);
        setLoading(false);

        if (result.error) {
            setError(result.error);
        } else {
            router.push('/');
        }
    }

    if (authLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
            </div>
        );
    }

    return (
        <main className="h-dvh overflow-hidden bg-[radial-gradient(circle_at_top_left,rgba(34,197,94,0.16),transparent_34%),radial-gradient(circle_at_bottom_right,rgba(201,162,39,0.11),transparent_32%),var(--background)] p-2 sm:p-4 lg:p-8">
            <div className="mx-auto grid h-full min-h-0 w-full max-w-6xl grid-cols-1 overflow-hidden rounded-2xl border border-border bg-background-secondary/72 shadow-[0_28px_90px_rgba(0,0,0,0.45)] backdrop-blur-xl lg:grid-cols-[1.05fr_0.95fr]">
                <section className="relative hidden border-r border-border bg-[linear-gradient(135deg,rgba(22,163,74,0.18),rgba(7,10,8,0.1))] p-8 lg:flex lg:flex-col lg:justify-between">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_35%_25%,rgba(34,197,94,0.18),transparent_28%)]" />
                    <div className="relative flex items-center gap-3">
                        <div className="relative h-11 w-11 overflow-hidden rounded-xl bg-surface ring-1 ring-border">
                            <Image src={brand.logo_url} alt={brand.brand_name} fill className="object-contain" sizes="44px" priority unoptimized />
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-text-primary">{brand.brand_name}</p>
                            <p className="text-xs text-text-muted">Admin Control Center</p>
                        </div>
                    </div>

                    <div className="relative max-w-md">
                        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                            Secure commerce operations
                        </div>
                        <h1 className="text-4xl font-semibold tracking-tight text-text-primary">
                            Manage products, orders, content, and growth from one focused console.
                        </h1>
                        <p className="mt-4 text-sm leading-6 text-text-secondary">
                            Built for daily store operations with quick access to catalog, WhatsApp ordering, CMS content, and audit visibility.
                        </p>
                    </div>

                    <div className="relative grid grid-cols-3 gap-3">
                        {[
                            ['API', 'Online'],
                            ['Catalog', 'Ready'],
                            ['Orders', 'Synced'],
                        ].map(([label, value]) => (
                            <div key={label} className="rounded-xl border border-border bg-background/45 p-4">
                                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">{label}</p>
                                <p className="mt-2 text-sm font-semibold text-text-primary">{value}</p>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="flex h-full min-h-0 items-center justify-center overflow-hidden p-4 sm:p-8">
                    <div className="w-full max-w-md">
                        <div className="mb-6 text-center lg:hidden">
                            <div className="relative mx-auto mb-3 h-16 w-16 overflow-hidden rounded-2xl bg-surface ring-1 ring-border max-[380px]:h-12 max-[380px]:w-12 max-[380px]:rounded-xl">
                                <Image src={brand.logo_url} alt={brand.brand_name} fill className="object-contain" sizes="64px" priority unoptimized />
                            </div>
                            <h1 className="text-lg font-semibold text-text-primary sm:text-xl">{brand.brand_name}</h1>
                            <p className="mt-1 text-xs text-text-muted sm:text-sm">Admin Control Center</p>
                        </div>

                        <div className="mb-5">
                            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-primary sm:text-xs">Authorized access</p>
                            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-text-primary sm:mt-3 sm:text-3xl">Welcome back</h2>
                            <p className="mt-1.5 text-sm text-text-secondary sm:mt-2">Sign in to continue managing the {brand.brand_name} store.</p>
                        </div>

                        <form onSubmit={handleSubmit} className="admin-panel space-y-4 p-4 sm:space-y-5 sm:p-6">
                            <div>
                                <label className="admin-label">Email Address</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    autoFocus
                                    autoComplete="email"
                                    placeholder="admin@rangaanaturals.in"
                                    className="admin-input h-11 w-full sm:h-12"
                                />
                            </div>

                            <div>
                                <div className="mb-1.5 flex items-center justify-between">
                                    <label className="text-[0.8125rem] font-medium text-text-secondary">Password</label>
                                    <span className="text-xs text-text-muted">Private session</span>
                                </div>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    autoComplete="current-password"
                                    placeholder="Enter password"
                                    className="admin-input h-11 w-full sm:h-12"
                                />
                            </div>

                            {error && (
                                <div className="rounded-xl border border-error/25 bg-error/10 px-3 py-2.5 text-sm text-error">
                                    {error}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="btn-admin btn-admin-primary h-11 w-full justify-center disabled:cursor-not-allowed disabled:opacity-60 sm:h-12"
                            >
                                {loading ? (
                                    <>
                                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/35 border-t-white" />
                                        Signing in
                                    </>
                                ) : (
                                    'Sign in to dashboard'
                                )}
                            </button>
                        </form>

                        <div className="mt-4 flex flex-col gap-1.5 text-xs text-text-muted sm:mt-5 sm:flex-row sm:items-center sm:justify-between">
                            <span>Access restricted to administrators.</span>
                            <span className="inline-flex items-center gap-1.5">
                                <span className="h-1.5 w-1.5 rounded-full bg-success" />
                                Protected console
                            </span>
                        </div>
                    </div>
                </section>
            </div>
        </main>
    );
}
