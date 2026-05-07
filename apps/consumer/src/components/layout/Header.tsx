"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { useTheme } from "@/components/providers/ThemeProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useSiteConfig } from "@/components/providers/SiteConfigProvider";
import { useTranslations } from "next-intl";

interface NavItem {
    href: string;
    label: string;
    children?: { href: string; label: string; icon: string }[];
}

export default function Header() {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [openDropdown, setOpenDropdown] = useState<string | null>(null);
    const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);
    const { theme, toggleTheme, mounted } = useTheme();
    const { locale, setLocale, isLoading } = useLanguage();
    const { config, categories } = useSiteConfig();
    const t = useTranslations("nav");
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Build product category children dynamically from database
    const productChildren = [
        ...categories.map(cat => ({
            href: `/shop?category=${cat.slug}`,
            label: cat.name,
            icon: cat.icon || '📦',
        })),
        { href: "/shop", label: "View All", icon: "→" },
    ];

    const navItems: NavItem[] = [
        config.header.show_products_menu
            ? {
                href: "/shop",
                label: t("products"),
                children: productChildren,
            }
            : null,
        config.header.show_story_menu
            ? {
                href: "#story",
                label: t("ourStory"),
                children: config.navigation.nav_story_links,
            }
            : null,
        config.header.show_quality_menu
            ? {
                href: "#quality",
                label: t("quality"),
                children: config.navigation.nav_quality_links,
            }
            : null,
        config.header.show_contact_link ? { href: config.header.contact_link_href, label: t("contact") } : null,
    ].filter((item): item is NavItem => Boolean(item));

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50);
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    // Close dropdown on outside click
    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                setOpenDropdown(null);
            }
        };
        document.addEventListener("mousedown", handleClick);
        return () => document.removeEventListener("mousedown", handleClick);
    }, []);

    // Lock body scroll when mobile menu open
    useEffect(() => {
        if (isMobileMenuOpen) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "";
        }
        return () => { document.body.style.overflow = ""; };
    }, [isMobileMenuOpen]);

    const handleNavClick = () => {
        setIsMobileMenuOpen(false);
        setOpenDropdown(null);
        setMobileExpanded(null);
    };

    return (
        <>
            <header
                style={{
                    transform: 'translate3d(0, 0, 0)',
                    WebkitBackfaceVisibility: 'hidden',
                    backfaceVisibility: 'hidden',
                }}
                className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-300 pt-[env(safe-area-inset-top,0px)] will-change-transform ${isScrolled || isMobileMenuOpen
                    ? "bg-background/88 backdrop-blur-2xl border-b border-primary/15 shadow-[0_18px_60px_rgba(15,42,29,0.12)]"
                    : "bg-transparent"
                    }`}
            >
                <div className="container-custom">
                    <nav className="flex h-16 items-center justify-between md:h-[72px]">
                        {/* Logo */}
                        <Link href="/" className="group flex min-w-0 items-center gap-2.5">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-primary/15 bg-white/80 shadow-[0_10px_30px_rgba(15,42,29,0.12)] ring-1 ring-white/40 transition-transform group-hover:scale-105 dark:bg-white/10 md:h-11 md:w-11">
                                <span className="relative h-8 w-8 overflow-hidden rounded-full bg-white md:h-9 md:w-9">
                                    <Image
                                        src={config.brand.logo_url}
                                        alt={`${config.brand.brand_name} Logo`}
                                        fill
                                        className="object-contain p-0.5"
                                        unoptimized
                                    />
                                </span>
                            </span>
                            <span className="min-w-0">
                                <span className="block truncate font-heading text-base font-bold leading-none text-foreground md:text-lg">
                                    {config.brand.brand_name}
                                </span>
                                <span className="mt-1 hidden text-[10px] font-semibold uppercase tracking-[0.18em] text-primary/100 sm:block">
                                    Pure Tamil harvests
                                </span>
                            </span>
                        </Link>

                        {/* Desktop Navigation */}
                        <div ref={dropdownRef} className="hidden items-center rounded-full border border-primary/10 bg-background/70 p-1 shadow-[0_12px_40px_rgba(15,42,29,0.08)] backdrop-blur-xl md:flex">
                            {navItems.map((item) => (
                                <div key={item.href} className="relative">
                                    {item.children ? (
                                        <>
                                            <button
                                                onClick={() => setOpenDropdown(openDropdown === item.label ? null : item.label)}
                                                className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-all ${openDropdown === item.label
                                                    ? "bg-primary text-white shadow-sm"
                                                    : "text-foreground/70 hover:bg-primary/10 hover:text-primary"
                                                    }`}
                                            >
                                                {item.label}
                                                <svg className={`w-3.5 h-3.5 transition-transform duration-200 ${openDropdown === item.label ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                                </svg>
                                            </button>

                                            {/* Desktop Dropdown */}
                                            <AnimatePresence>
                                                {openDropdown === item.label && (
                                                    <motion.div
                                                        initial={{ opacity: 0, y: 8 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        exit={{ opacity: 0, y: 8 }}
                                                        transition={{ duration: 0.15 }}
                                                        className="absolute left-0 top-full mt-3 w-64 overflow-hidden rounded-2xl border border-primary/15 bg-background/95 p-2 shadow-[0_24px_70px_rgba(15,42,29,0.18)] backdrop-blur-2xl"
                                                    >
                                                        <div className="mb-1 px-3 py-2">
                                                            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-primary/75">{item.label}</p>
                                                        </div>
                                                        <div className="space-y-1">
                                                            {item.children.map((child) => (
                                                                <Link
                                                                    key={child.href}
                                                                    href={child.href}
                                                                    onClick={handleNavClick}
                                                                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-foreground/70 transition-colors hover:bg-primary/10 hover:text-primary"
                                                                >
                                                                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-sm">{child.icon}</span>
                                                                    <span>{child.label}</span>
                                                                </Link>
                                                            ))}
                                                        </div>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </>
                                    ) : (
                                        <Link
                                            href={item.href}
                                            onClick={handleNavClick}
                                            className="rounded-full px-4 py-2 text-sm font-semibold text-foreground/70 transition-colors hover:bg-primary/10 hover:text-primary"
                                        >
                                            {item.label}
                                        </Link>
                                    )}
                                </div>
                            ))}
                        </div>

                        {/* Right Actions */}
                        <div className="flex items-center gap-2">
                            {/* Language Switcher */}
                            {config.header.show_language_switcher && !isLoading && (
                                <div className="flex items-center rounded-full border border-primary/10 bg-background/70 p-[3px] shadow-sm backdrop-blur-xl">
                                    <button
                                        onClick={() => locale !== "en" && setLocale("en")}
                                        className={`px-2 py-0.5 rounded-full text-[10px] font-medium transition-all max-[380px]:px-1.5 ${locale === "en"
                                            ? "bg-primary text-white"
                                            : "text-foreground/60 hover:text-primary"
                                            }`}
                                    >
                                        EN
                                    </button>
                                    <button
                                        onClick={() => locale !== "ta" && setLocale("ta")}
                                        className={`px-2 py-0.5 rounded-full text-[10px] font-medium transition-all max-[380px]:px-1.5 ${locale === "ta"
                                            ? "bg-primary text-white"
                                            : "text-foreground/60 hover:text-primary"
                                            }`}
                                    >
                                        தமிழ்
                                    </button>
                                </div>
                            )}

                            {/* Theme Toggle */}
                            {config.header.show_theme_toggle && mounted && (
                                <button
                                    onClick={toggleTheme}
                                    className="flex h-10 w-10 items-center justify-center rounded-full border border-primary/10 bg-background/70 text-foreground/70 shadow-sm backdrop-blur-xl transition-colors hover:bg-primary/10 hover:text-primary max-[380px]:h-9 max-[380px]:w-9"
                                    aria-label="Toggle theme"
                                >
                                    {theme === "light" ? (
                                        <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                                        </svg>
                                    ) : (
                                        <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                                        </svg>
                                    )}
                                </button>
                            )}

                            {/* Mobile Menu Button */}
                            <button
                                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                                className="flex h-10 w-10 items-center justify-center rounded-full border border-primary/10 bg-background/75 text-foreground shadow-sm backdrop-blur-xl transition-colors hover:bg-primary/10 max-[380px]:h-9 max-[380px]:w-9 md:hidden"
                                aria-label="Toggle menu"
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    {isMobileMenuOpen ? (
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    ) : (
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                    )}
                                </svg>
                            </button>
                        </div>
                    </nav>
                </div>
            </header>

            {/* ══ Mobile Menu ══ */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[95] bg-background/96 pt-20 backdrop-blur-2xl"
                    >
                        <nav className="h-full overflow-y-auto px-5 py-5">
                            <div className="flex flex-col gap-2">
                                {navItems.map((item) => (
                                    <div key={item.href}>
                                        {item.children ? (
                                            <>
                                                {/* Parent with expand/collapse */}
                                                <button
                                                    onClick={() => setMobileExpanded(mobileExpanded === item.label ? null : item.label)}
                                                    className="flex w-full items-center justify-between rounded-2xl border border-primary/10 bg-surface/70 px-4 py-3.5 text-left shadow-sm transition-colors hover:bg-primary/10"
                                                >
                                                    <span className="font-heading text-lg font-semibold text-foreground">{item.label}</span>
                                                    <svg className={`w-4 h-4 text-foreground/30 transition-transform duration-200 ${mobileExpanded === item.label ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                                    </svg>
                                                </button>

                                                {/* Nested items */}
                                                <AnimatePresence>
                                                    {mobileExpanded === item.label && (
                                                        <motion.div
                                                            initial={{ height: 0, opacity: 0 }}
                                                            animate={{ height: "auto", opacity: 1 }}
                                                            exit={{ height: 0, opacity: 0 }}
                                                            transition={{ duration: 0.2 }}
                                                            className="overflow-hidden"
                                                        >
                                                            <div className="space-y-1 px-2 pb-2 pt-2">
                                                                {item.children.map((child) => (
                                                                    <Link
                                                                        key={child.href}
                                                                        href={child.href}
                                                                        onClick={handleNavClick}
                                                                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-foreground/60 transition-colors hover:bg-primary/10 hover:text-primary"
                                                                    >
                                                                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-sm">{child.icon}</span>
                                                                        <span>{child.label}</span>
                                                                    </Link>
                                                                ))}
                                                            </div>
                                                        </motion.div>
                                                    )}
                                                </AnimatePresence>
                                            </>
                                        ) : (
                                            <Link
                                                href={item.href}
                                                onClick={handleNavClick}
                                                className="block rounded-2xl border border-primary/10 bg-surface/70 px-4 py-3.5 font-heading text-lg font-semibold text-foreground shadow-sm transition-colors hover:bg-primary/10 hover:text-primary"
                                            >
                                                {item.label}
                                            </Link>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </nav>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
