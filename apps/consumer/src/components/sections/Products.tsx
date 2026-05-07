"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { ProductWithRelations, Category } from "@rangaa/shared";

// Helper to get price range
function getPriceRange(product: ProductWithRelations): { min: number; max: number } {
    if (!product.variants || product.variants.length === 0) return { min: 0, max: 0 };
    const prices = product.variants.map((v) => v.price);
    return { min: Math.min(...prices), max: Math.max(...prices) };
}

export default function Products({ products, categories }: { products: ProductWithRelations[], categories: Category[] }) {
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [activeFilter, setActiveFilter] = useState("All");
    const [searchQuery, setSearchQuery] = useState("");

    const t = useTranslations("products");
    const tCommon = useTranslations("common");

    // Lock body scroll when popup is open
    useEffect(() => {
        if (selectedCategory) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "";
        }
        return () => { document.body.style.overflow = ""; };
    }, [selectedCategory]);

    const filterOptions = [
        { key: "All", label: t("filters.all") || "All" },
        ...categories.map(c => ({ key: c.id, label: c.name }))
    ];

    const filteredCategories = categories.filter((cat) => {
        if (activeFilter !== "All" && cat.id !== activeFilter) {
            return false;
        }
        if (searchQuery && !cat.name.toLowerCase().includes(searchQuery.toLowerCase())) {
            return false;
        }
        return true;
    });

    const selectedCat = categories.find((c) => c.id === selectedCategory);
    const categoryProducts = selectedCategory
        ? products.filter((p) => p.category_id === selectedCategory).slice(0, 6)
        : [];
    const activeCategoryName = activeFilter === "All"
        ? t("filters.all")
        : categories.find((category) => category.id === activeFilter)?.name || t("filters.all");

    return (
        <section id="products" className="relative overflow-hidden bg-background py-12 md:py-16">
            {/* Background */}
            <div className="absolute inset-0 z-0">
                <Image
                    src="/images/products-ecosystem-bg.jpg"
                    alt="Green agricultural landscape"
                    fill
                    className="object-cover object-center opacity-[0.07] dark:opacity-10"
                />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_10%,rgba(76,175,80,0.14),transparent_28%),radial-gradient(circle_at_82%_16%,rgba(201,162,39,0.12),transparent_26%),linear-gradient(180deg,var(--background),rgba(250,250,247,0.9))] dark:bg-[radial-gradient(circle_at_18%_10%,rgba(76,175,80,0.16),transparent_28%),linear-gradient(180deg,var(--background),rgba(15,42,29,0.94))]" />
            </div>

            <div className="container-custom relative z-10">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    viewport={{ once: true }}
                    className="mx-auto mb-6 max-w-4xl text-center md:mb-8"
                >
                    <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/10 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.2em] text-primary">
                        <span>🌾</span>
                        {t("label")}
                    </span>
                    <h2 className="mt-5 font-heading text-4xl leading-tight text-foreground md:text-6xl">
                        {t("title")} <span className="text-gradient">{t("titleHighlight")}</span>
                    </h2>
                    <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-foreground/60 md:text-base">
                        {t("description")}
                    </p>
                </motion.div>

                {/* Search & Filters */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.1 }}
                    viewport={{ once: true }}
                    className="mx-auto mb-6 max-w-5xl rounded-[2rem] border border-primary/12 bg-surface/75 p-3 shadow-[0_24px_70px_rgba(15,42,29,0.08)] backdrop-blur-xl md:mb-8 md:p-4"
                >
                    <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
                        <div className="relative">
                        <input
                            type="text"
                            placeholder={tCommon("searchProducts")}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                                className="h-12 w-full rounded-2xl border border-primary/15 bg-background/80 px-5 pl-12 text-sm text-foreground shadow-inner shadow-primary/5 placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-primary/25"
                        />
                        <svg
                                className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-foreground/40"
                            fill="none" viewBox="0 0 24 24" stroke="currentColor"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                        <div className="grid grid-cols-2 gap-2 rounded-2xl border border-primary/10 bg-background/60 p-2 text-center sm:flex sm:items-center">
                            <div className="rounded-xl px-3 py-2">
                                <p className="text-base font-bold leading-none text-foreground">{categories.length}</p>
                                <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-foreground/45">Categories</p>
                            </div>
                            <div className="rounded-xl px-3 py-2">
                                <p className="text-base font-bold leading-none text-foreground">{products.length}</p>
                                <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-foreground/45">Products</p>
                            </div>
                        </div>
                    </div>
                    <div className="mt-3 flex flex-wrap justify-center gap-2">
                        {filterOptions.map((filter) => (
                            <button
                                key={filter.key}
                                onClick={() => setActiveFilter(filter.key)}
                                className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-all ${activeFilter === filter.key
                                    ? "bg-primary text-white shadow-[0_12px_30px_rgba(46,125,50,0.2)]"
                                    : "bg-background/80 text-foreground/60 ring-1 ring-primary/10 hover:bg-primary/10 hover:text-primary"
                                    }`}
                            >
                                {filter.label}
                            </button>
                        ))}
                    </div>
                    <p className="mt-3 text-center text-xs font-medium text-foreground/45">
                        Showing {filteredCategories.length} result{filteredCategories.length === 1 ? "" : "s"} in {activeCategoryName}
                    </p>
                </motion.div>

                {/* Category Grid */}
                <motion.div layout className="mx-auto grid max-w-6xl grid-cols-2 gap-3 md:gap-4">
                    <AnimatePresence mode="popLayout">
                        {filteredCategories.map((category, index) => {
                            const catProductCount = products.filter(p => p.category_id === category.id).length;
                            return (
                                <motion.div
                                    key={category.id}
                                    layout
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    transition={{ duration: 0.3, delay: index * 0.04 }}
                                    onClick={() => setSelectedCategory(category.id)}
                                    className="group cursor-pointer overflow-hidden rounded-2xl border border-primary/12 bg-surface shadow-[0_18px_50px_rgba(15,42,29,0.08)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_30px_90px_rgba(15,42,29,0.14)] md:rounded-[2rem]"
                                >
                                    <div className={`relative h-36 overflow-hidden bg-gradient-to-br sm:h-44 md:h-52 ${category.color_class || "from-green-50 to-green-100"}`}>
                                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(255,255,255,0.86),transparent_32%)]" />
                                        <div className="absolute left-3 top-3 flex h-9 w-9 items-center justify-center rounded-xl border border-white/50 bg-white/70 text-lg shadow-sm backdrop-blur-xl md:left-5 md:top-5 md:h-12 md:w-12 md:rounded-2xl md:text-2xl">
                                            {category.icon || "🌾"}
                                        </div>
                                        <div className="absolute inset-0 flex items-center justify-center pt-5">
                                            <span className="text-5xl opacity-90 drop-shadow-sm transition-transform duration-500 group-hover:scale-110 sm:text-6xl md:text-8xl">{category.icon || "🌾"}</span>
                                        </div>
                                        <div className="absolute inset-0 bg-gradient-to-t from-background/75 via-transparent to-transparent" />
                                        <div className="absolute bottom-3 right-3 md:bottom-4 md:right-4">
                                                <span className="rounded-full bg-background/75 px-2.5 py-1 text-[10px] font-semibold text-foreground/75 shadow-sm backdrop-blur-xl ring-1 ring-primary/10 md:px-3 md:py-1.5 md:text-xs">
                                                    {catProductCount} {tCommon("items")}
                                                </span>
                                        </div>
                                    </div>
                                    <div className="p-3 md:p-5">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <h3 className="font-heading text-lg leading-tight text-foreground md:text-2xl">{category.name}</h3>
                                                <p className="mt-1 line-clamp-2 text-xs leading-5 text-foreground/55 md:mt-2 md:text-sm">{category.description || "Explore curated products from this collection."}</p>
                                            </div>
                                            <span className="mt-0.5 hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary transition-transform group-hover:translate-x-1 sm:flex">
                                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                                </svg>
                                            </span>
                                        </div>
                                        <div className="mt-3 flex items-center text-xs font-semibold text-primary md:mt-5 md:text-sm">
                                            <span>{tCommon("explore")}</span>
                                            <svg className="h-4 w-4 transform transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                            </svg>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                </motion.div>

                {/* View All CTA */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    viewport={{ once: true }}
                    className="text-center mt-4"
                >
                    <Link href="/shop" className="btn-secondary inline-flex items-center gap-2 text-sm">
                        <span>{tCommon("viewAll")}</span>
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                    </Link>
                </motion.div>
            </div>

            {/* ══════════ VIEWPORT-FIXED CATEGORY POPUP ══════════ */}
            <AnimatePresence>
                {selectedCategory && selectedCat && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="fixed inset-0 z-[90] bg-black/55 backdrop-blur-md"
                        onClick={() => setSelectedCategory(null)}
                    >
                        <motion.div
                            initial={{ y: "100%" }}
                            animate={{ y: 0 }}
                            exit={{ y: "100%" }}
                            transition={{ type: "spring", damping: 30, stiffness: 300 }}
                            onClick={(e) => e.stopPropagation()}
                            className="fixed inset-x-0 bottom-0 top-14 flex flex-col overflow-hidden rounded-t-[2rem] bg-background shadow-[0_-30px_100px_rgba(0,0,0,0.28)] md:top-16 md:rounded-t-[2.5rem]"
                        >
                            {/* Top accent line */}
                            <div className={`h-1.5 w-full bg-gradient-to-r ${selectedCat.color_class || "from-green-500 to-green-600"}`} />

                            {/* ── Header ── */}
                            <div className="flex-shrink-0 border-b border-primary/10 bg-surface/78 px-4 py-4 backdrop-blur-xl md:px-6">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <button
                                            onClick={() => setSelectedCategory(null)}
                                            className="flex h-10 w-10 items-center justify-center rounded-full bg-background/70 text-foreground/60 ring-1 ring-primary/10 transition-colors hover:bg-primary/10 hover:text-primary"
                                        >
                                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                                            </svg>
                                        </button>
                                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-2xl ring-1 ring-primary/10">
                                            {selectedCat.icon || "🌾"}
                                        </div>
                                        <div>
                                            <h3 className="font-heading text-xl leading-tight text-foreground">{selectedCat.name}</h3>
                                            <p className="mt-0.5 text-xs font-medium text-foreground/45">{categoryProducts.length} products available</p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => setSelectedCategory(null)}
                                        className="flex h-10 w-10 items-center justify-center rounded-full bg-background/70 text-foreground/50 ring-1 ring-primary/10 transition-colors hover:bg-primary/10 hover:text-primary"
                                    >
                                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </div>
                            </div>

                            {/* ── Products Grid (scrollable area fits viewport) ── */}
                            <div className="flex-1 overflow-y-auto px-3 py-4 md:px-6 md:py-6">
                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                                    {categoryProducts.map((product, index) => (
                                        <PopupProductCard key={product.id} product={product} index={index} />
                                    ))}
                                </div>
                            </div>

                            {/* ── Bottom CTA (pinned) ── */}
                            <div className="flex-shrink-0 border-t border-primary/10 bg-surface/78 px-4 py-3 backdrop-blur-xl md:px-6">
                                <Link
                                    href={`/shop?category=${selectedCategory}`}
                                    className="mx-auto flex w-full max-w-xl items-center justify-center gap-2 rounded-2xl bg-primary py-3.5 text-sm font-semibold text-white shadow-[0_16px_40px_rgba(46,125,50,0.25)] transition-all hover:bg-primary/90 active:scale-[0.98]"
                                    onClick={() => setSelectedCategory(null)}
                                >
                                    <span>See All {selectedCat.name} Products</span>
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                    </svg>
                                </Link>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </section>
    );
}

// ── Popup Product Card (links to detail page) ──
function PopupProductCard({ product, index }: { product: ProductWithRelations; index: number }) {
    const priceRange = getPriceRange(product);
    const weight = product.variants && product.variants.length > 0 ? product.variants[0].label : "";

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.06 }}
        >
            <Link href={`/shop/${product.slug}`} className="group block overflow-hidden rounded-2xl border border-primary/10 bg-surface shadow-[0_18px_55px_rgba(15,42,29,0.08)]">
                {/* Image */}
                <div className="relative aspect-square overflow-hidden bg-grass-light dark:bg-surface">
                    <Image
                        src={product.thumbnail_url || "/images/placeholder.jpg"}
                        alt={product.name}
                        fill
                        className="object-cover object-center transition-transform duration-500 group-hover:scale-110"
                        sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 25vw"
                    />
                    {product.badge && (
                        <div className="absolute top-2 left-2">
                            <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${product.badge === "bestseller" ? "bg-primary text-white"
                                : product.badge === "new" ? "bg-amber-500 text-white"
                                    : "bg-green-600 text-white"
                                }`}>
                                {product.badge === "bestseller" ? "Best" : product.badge === "new" ? "New" : "Organic"}
                            </span>
                        </div>
                    )}
                </div>

                {/* Content */}
                <div className="p-3">
                    <h4 className="font-semibold text-sm text-foreground leading-snug line-clamp-2">{product.name}</h4>
                    <p className="text-[11px] text-foreground/50 mt-0.5">{weight}</p>

                    {/* Rating */}
                    <div className="flex items-center gap-1 mt-1">
                        <div className="flex">
                            {[...Array(5)].map((_, i) => (
                                <svg key={i} className={`w-2.5 h-2.5 ${i < Math.floor(product.rating || 5) ? "text-amber-400" : "text-foreground/20"}`} fill="currentColor" viewBox="0 0 20 20">
                                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                            ))}
                        </div>
                        <span className="text-[10px] text-foreground/40">({product.review_count || 0})</span>
                    </div>

                    {/* Price Range */}
                    <div className="mt-1.5">
                        {priceRange.min > 0 && priceRange.min === priceRange.max ? (
                            <span className="text-base font-bold text-foreground">₹{priceRange.min}</span>
                        ) : priceRange.min > 0 ? (
                            <span className="text-base font-bold text-foreground">₹{priceRange.min} - ₹{priceRange.max}</span>
                        ) : null}
                    </div>
                </div>
            </Link>
        </motion.div>
    );
}
