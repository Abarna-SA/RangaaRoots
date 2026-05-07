"use client";

import Link from "next/link";
import Image from "next/image";
import { useSiteConfig } from "@/components/providers/SiteConfigProvider";

export default function Footer() {
    const { config, categories } = useSiteConfig();
    const currentYear = new Date().getFullYear();

    // Build quick links from dynamic categories
    const quickLinks = categories.map(cat => ({
        label: cat.name,
        href: `/shop?category=${cat.slug}`,
    }));

    // Company links from config
    const companyLinks = config.footer.footer_company_links;

    // Social links with SVG paths — only show links that have URLs
    const socialLinks = [
        { label: "WhatsApp", href: config.social.social_whatsapp, d: "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" },
        { label: "Instagram", href: config.social.social_instagram, d: "M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" },
        { label: "Facebook", href: config.social.social_facebook, d: "M18.77 7.46H14.5v-1.9c0-.9.6-1.1 1-1.1h3V.5L14.17.5C10.24.5 9.25 3.11 9.25 5.11v2.35H6.5V12h2.75v12h5.25V12h3.54l.72-4.54z" },
        { label: "YouTube", href: config.social.social_youtube, d: "M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" },
    ].filter(s => s.href); // Only show social links that have URLs

    // Build copyright text with year replacement
    const copyrightText = config.brand.copyright_text.replace('{year}', String(currentYear));

    return (
        <footer id="contact" className="relative bg-[#1a2e1a] text-white overflow-hidden">
            {/* Decorative organic shapes */}
            <div className="absolute top-0 left-0 w-64 h-64 bg-primary/5 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl" />
            <div className="absolute bottom-0 right-0 w-48 h-48 bg-primary/5 rounded-full translate-x-1/3 translate-y-1/3 blur-3xl" />

            {/* ── Main Footer Grid ── */}
            <div className="container-custom py-8">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
                    {/* Brand */}
                    <div className="col-span-2 md:col-span-1">
                        <Link href="/" className="flex items-center gap-2.5 mb-3">
                            <Image
                                src={config.brand.logo_url}
                                alt={config.brand.brand_name}
                                width={36}
                                height={36}
                                className="rounded-full ring-2 ring-white/10"
                            />
                            <span className="font-heading text-lg font-bold">{config.brand.brand_name}</span>
                        </Link>
                        <p className="text-white/50 text-xs leading-relaxed max-w-xs">
                            {config.footer.footer_description}
                        </p>

                        {/* Socials */}
                        <div className="flex gap-2 mt-3">
                            {socialLinks.map((s) => (
                                <a
                                    key={s.label}
                                    href={s.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={s.label}
                                    className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 flex items-center justify-center transition-all duration-200 hover:scale-110"
                                >
                                    <svg className="w-3.5 h-3.5 text-white/60" fill="currentColor" viewBox="0 0 24 24"><path d={s.d} /></svg>
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Shop Categories */}
                    <div>
                        <h4 className="text-[11px] font-bold uppercase tracking-[0.15em] text-primary/80 mb-3">Shop</h4>
                        <ul className="space-y-1.5">
                            {quickLinks.map((link) => (
                                <li key={link.label}>
                                    <Link href={link.href} className="text-xs text-white/50 hover:text-white hover:translate-x-0.5 transition-all duration-200 inline-block">
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Company */}
                    <div>
                        <h4 className="text-[11px] font-bold uppercase tracking-[0.15em] text-primary/80 mb-3">Company</h4>
                        <ul className="space-y-1.5">
                            {companyLinks.map((link) => (
                                <li key={link.label}>
                                    <Link href={link.href} className="text-xs text-white/50 hover:text-white hover:translate-x-0.5 transition-all duration-200 inline-block">
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact Info */}
                    <div>
                        <h4 className="text-[11px] font-bold uppercase tracking-[0.15em] text-primary/80 mb-3">Contact</h4>
                        <div className="space-y-2">
                            <a href={`tel:${config.contact.contact_phone}`} className="flex items-center gap-2 text-xs text-white/50 hover:text-white transition-colors">
                                <svg className="w-3.5 h-3.5 text-white/30 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                </svg>
                                {config.contact.contact_phone_display}
                            </a>
                            <a href={`mailto:${config.contact.contact_email}`} className="flex items-center gap-2 text-xs text-white/50 hover:text-white transition-colors">
                                <svg className="w-3.5 h-3.5 text-white/30 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                </svg>
                                {config.contact.contact_email}
                            </a>
                            <div className="flex items-start gap-2 text-xs text-white/50">
                                <svg className="w-3.5 h-3.5 text-white/30 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                                {config.contact.contact_address}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Bottom Bar ── */}
            <div className="border-t border-white/5">
                <div className="container-custom py-4">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
                        <p className="text-[11px] text-white/25 text-center sm:text-left">
                            {copyrightText}
                        </p>
                        <div className="flex items-center gap-1.5 text-[11px] text-white/25">
                            <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary/50 animate-pulse" />
                            <span>{config.brand.footer_tagline}</span>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}
