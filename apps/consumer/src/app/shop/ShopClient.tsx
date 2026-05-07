"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { ProductWithRelations, Category } from "@rangaa/shared";

interface ShopClientProps {
    initialProducts: ProductWithRelations[];
    categories: Category[];
}

function ShopContent({ initialProducts, categories }: ShopClientProps) {
    const searchParams = useSearchParams();
    const t = useTranslations("shop");

    // URL-driven state
    const urlCategory = searchParams.get("category") || "";
    const urlSort = searchParams.get("sort") || "relevance";
    const urlQuery = searchParams.get("q") || "";
    const urlMinPrice = Number(searchParams.get("minPrice") || 0);
    const urlMaxPrice = Number(searchParams.get("maxPrice") || 5000);
    const urlRating = Number(searchParams.get("rating") || 0);
    const urlInStock = searchParams.get("inStock") !== "false";

    // Local state for inputs
    const [searchQuery, setSearchQuery] = useState(urlQuery);
    const [selectedCategories, setSelectedCategories] = useState<Set<string>>(
        new Set(urlCategory ? urlCategory.split(",") : [])
    );
    const [sortBy, setSortBy] = useState(urlSort);
    const [minPrice] = useState(urlMinPrice);
    const [maxPrice] = useState(urlMaxPrice);
    const [minRating] = useState(urlRating);
    const [inStockOnly, setInStockOnly] = useState(urlInStock);
    const [showMobileFilters, setShowMobileFilters] = useState(false);
    const [showMobileSort, setShowMobileSort] = useState(false);

    // Lock scroll when mobile sheets open
    useEffect(() => {
        if (showMobileFilters || showMobileSort) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "";
        }
        return () => { document.body.style.overflow = ""; };
    }, [showMobileFilters, showMobileSort]);

    // Filter & sort products
    const filteredProducts = useMemo(() => {
        let result = [...initialProducts];

        // Category filter
        if (selectedCategories.size > 0) {
            result = result.filter((p) => p.category_id && selectedCategories.has(p.category_id));
        }

        // Search
        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            result = result.filter(
                (p) =>
                    p.name.toLowerCase().includes(q) ||
                    (p.category?.name?.toLowerCase() || "").includes(q) ||
                    (p.description?.toLowerCase().includes(q) ?? false)
            );
        }

        // Price range
        result = result.filter((p) => {
            const prices = p.variants?.map(v => v.price) || [0];
            const pMin = Math.min(...prices);
            return pMin >= minPrice && pMin <= maxPrice;
        });

        // Rating
        if (minRating > 0) {
            result = result.filter((p) => (p.rating || 0) >= minRating);
        }

        // In stock
        if (inStockOnly) {
            result = result.filter((p) => {
                const stock = p.variants?.reduce((acc, v) => acc + (v.stock_qty || 0), 0) || 0;
                return stock > 0;
            });
        }

        // Sort
        result.sort((a, b) => {
            const aPrices = a.variants?.map(v => v.price) || [0];
            const bPrices = b.variants?.map(v => v.price) || [0];
            const aMinP = Math.min(...aPrices);
            const bMinP = Math.min(...bPrices);
            
            switch (sortBy) {
                case "price-asc": return aMinP - bMinP;
                case "price-desc": return bMinP - aMinP;
                case "rating": return (b.rating || 0) - (a.rating || 0);
                case "newest": return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
                case "name": return a.name.localeCompare(b.name);
                case "relevance":
                default: 
                    // Fallback to display_order or simple id
                    return (a.display_order || 0) - (b.display_order || 0);
            }
        });

        return result;
    }, [initialProducts, selectedCategories, searchQuery, sortBy, minPrice, maxPrice, minRating, inStockOnly]);

    const toggleCategory = (catId: string) => {
        setSelectedCategories((prev) => {
            const next = new Set(prev);
            if (next.has(catId)) {
                next.delete(catId);
            } else {
                next.add(catId);
            }
            return next;
        });
    };

    const clearFilters = () => {
        setSelectedCategories(new Set());
        setSearchQuery("");
        setSortBy("relevance");
        setInStockOnly(true);
    };

    const sortOptions = [
        { key: "relevance", label: t("sortRelevance") },
        { key: "price-asc", label: t("sortPriceLow") },
        { key: "price-desc", label: t("sortPriceHigh") },
        { key: "rating", label: t("sortRating") },
        { key: "newest", label: t("sortNewest") },
        { key: "name", label: t("sortName") },
    ];

    const activeFilterCount = selectedCategories.size + (inStockOnly ? 0 : 1) + (minRating > 0 ? 1 : 0);

    return (
        <div className="min-h-screen bg-background pt-20 md:pt-24">
            {/* ── Top Search Bar ── */}
            <div className="sticky top-16 md:top-20 z-30 bg-background/95 backdrop-blur-md border-b border-primary/10 py-3">
                <div className="container-custom">
                    <div className="relative max-w-2xl mx-auto">
                        <input
                            type="text"
                            placeholder={t("searchPlaceholder")}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full px-5 py-2.5 pl-11 rounded-full bg-surface border border-primary/20 text-sm text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-primary/30"
                        />
                        <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        {searchQuery && (
                            <button onClick={() => setSearchQuery("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-foreground/40 hover:text-foreground">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* ── Breadcrumb & Count ── */}
            <div className="container-custom py-3">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs text-foreground/50">
                        <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-4 0a1 1 0 01-1-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 01-1 1" />
                            </svg>
                            Home
                        </Link>
                        <svg className="w-3 h-3 text-foreground/25" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                        </svg>
                        {selectedCategories.size === 1 ? (
                            <>
                                <Link href="/shop" onClick={() => clearFilters()} className="hover:text-primary transition-colors">
                                    {t("title")}
                                </Link>
                                <svg className="w-3 h-3 text-foreground/25" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                                </svg>
                                <span className="text-foreground font-medium">
                                    {categories.find(c => selectedCategories.has(c.id))?.name || ""}
                                </span>
                            </>
                        ) : (
                            <span className="text-foreground font-medium">{t("title")}</span>
                        )}
                    </div>
                    <span className="text-[11px] text-foreground/40">
                        {filteredProducts.length} {t("productsLabel")}
                    </span>
                </div>
            </div>

            {/* ── Mobile Sort/Filter Toolbar ── */}
            <div className="md:hidden sticky top-[108px] z-20 bg-background border-y border-primary/10">
                <div className="grid grid-cols-2 divide-x divide-primary/10">
                    <button
                        onClick={() => setShowMobileSort(true)}
                        className="flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium text-foreground/70"
                    >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                        </svg>
                        {t("sort")}
                    </button>
                    <button
                        onClick={() => setShowMobileFilters(true)}
                        className="flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium text-foreground/70"
                    >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                        </svg>
                        {t("filter")}
                        {activeFilterCount > 0 && (
                            <span className="bg-primary text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                                {activeFilterCount}
                            </span>
                        )}
                    </button>
                </div>
            </div>

            {/* ── MAIN CONTENT ── */}
            <div className="container-custom pb-12 mt-3">
                <div className="flex gap-6">
                    {/* ── Desktop Sidebar Filters ── */}
                    <aside className="hidden md:block w-56 flex-shrink-0">
                        <div className="sticky top-28 space-y-5">
                            <div className="flex items-center justify-between">
                                <h3 className="font-heading text-sm font-semibold text-foreground">{t("filters")}</h3>
                                {activeFilterCount > 0 && (
                                    <button onClick={clearFilters} className="text-[11px] text-primary hover:underline">{t("clearAll")}</button>
                                )}
                            </div>

                            {/* Category */}
                            <div>
                                <h4 className="text-[11px] font-semibold text-foreground/50 uppercase tracking-wider mb-2">{t("category")}</h4>
                                <div className="space-y-1.5">
                                    {categories.map((cat) => (
                                        <label key={cat.id} className="flex items-center gap-2 cursor-pointer group">
                                            <input
                                                type="checkbox"
                                                checked={selectedCategories.has(cat.id)}
                                                onChange={() => toggleCategory(cat.id)}
                                                className="w-3.5 h-3.5 rounded border-foreground/20 text-primary focus:ring-primary/30"
                                            />
                                            {/* Note: I removed the .icon display if backend doesn't supply it or map it as string. Wait Backend supplies icon as string | null */}
                                            <span className="text-xs text-foreground/70 group-hover:text-primary transition-colors flex items-center">
                                                {cat.icon && <span className="mr-1">{cat.icon}</span>} {cat.name}
                                            </span>
                                            <span className="text-[10px] text-foreground/30 ml-auto">
                                                ({initialProducts.filter((p) => p.category_id === cat.id).length})
                                            </span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Rating */}
                            <div>
                                <h4 className="text-[11px] font-semibold text-foreground/50 uppercase tracking-wider mb-2">{t("rating")}</h4>
                                <div className="space-y-1.5">
                                    {[4, 3, 2].map((star) => (
                                        <label key={star} className="flex items-center gap-2 cursor-pointer">
                                            <input type="checkbox" className="w-3.5 h-3.5 rounded border-foreground/20 text-primary focus:ring-primary/30" />
                                            <div className="flex items-center gap-0.5">
                                                {[...Array(5)].map((_, i) => (
                                                    <svg key={i} className={`w-3 h-3 ${i < star ? "text-amber-400" : "text-foreground/15"}`} fill="currentColor" viewBox="0 0 20 20">
                                                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                                    </svg>
                                                ))}
                                            </div>
                                            <span className="text-[11px] text-foreground/40">& up</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Availability */}
                            <div>
                                <h4 className="text-[11px] font-semibold text-foreground/50 uppercase tracking-wider mb-2">{t("availability")}</h4>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={inStockOnly}
                                        onChange={(e) => setInStockOnly(e.target.checked)}
                                        className="w-3.5 h-3.5 rounded border-foreground/20 text-primary focus:ring-primary/30"
                                    />
                                    <span className="text-xs text-foreground/70">{t("inStockOnly")}</span>
                                </label>
                            </div>
                        </div>
                    </aside>

                    {/* ── Product Grid Area ── */}
                    <div className="flex-1">
                        {/* Desktop Sort */}
                        <div className="hidden md:flex items-center justify-between mb-4">
                            <h1 className="font-heading text-xl text-foreground">{t("title")}</h1>
                            <div className="flex items-center gap-2">
                                <span className="text-xs text-foreground/50">{t("sortBy")}:</span>
                                <select
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value)}
                                    className="text-xs bg-surface border border-primary/15 rounded-lg px-3 py-1.5 text-foreground focus:ring-1 focus:ring-primary/30 focus:outline-none"
                                >
                                    {sortOptions.map((opt) => (
                                        <option key={opt.key} value={opt.key}>{opt.label}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Products */}
                        {filteredProducts.length === 0 ? (
                            <div className="text-center py-16">
                                <span className="text-4xl mb-3 block">🔍</span>
                                <h3 className="font-heading text-lg text-foreground mb-1">{t("noResults")}</h3>
                                <p className="text-sm text-foreground/50">{t("noResultsDesc")}</p>
                                <button onClick={clearFilters} className="btn-primary text-sm mt-4">{t("clearAll")}</button>
                            </div>
                        ) : (
                            <motion.div layout className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
                                <AnimatePresence mode="popLayout">
                                    {filteredProducts.map((product, index) => (
                                        <ShopProductCard key={product.id} product={product} index={index} />
                                    ))}
                                </AnimatePresence>
                            </motion.div>
                        )}
                    </div>
                </div>
            </div>

            {/* ══ Mobile Sort Bottom Sheet ══ */}
            <AnimatePresence>
                {showMobileSort && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 bg-black/40"
                        onClick={() => setShowMobileSort(false)}
                    >
                        <motion.div
                            initial={{ y: "100%" }}
                            animate={{ y: 0 }}
                            exit={{ y: "100%" }}
                            transition={{ type: "spring", damping: 30, stiffness: 300 }}
                            onClick={(e) => e.stopPropagation()}
                            className="absolute bottom-0 left-0 right-0 bg-background rounded-t-2xl"
                        >
                            <div className="w-10 h-1 bg-foreground/20 rounded-full mx-auto mt-3" />
                            <div className="p-5">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="font-heading text-base text-foreground">{t("sortBy")}</h3>
                                    <button onClick={() => setShowMobileSort(false)}>
                                        <svg className="w-5 h-5 text-foreground/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </div>
                                <div className="space-y-1">
                                    {sortOptions.map((opt) => (
                                        <button
                                            key={opt.key}
                                            onClick={() => { setSortBy(opt.key); setShowMobileSort(false); }}
                                            className={`w-full text-left px-4 py-3 rounded-xl text-sm transition-colors ${sortBy === opt.key ? "bg-primary/10 text-primary font-medium" : "text-foreground/70 hover:bg-grass-light"}`}
                                        >
                                            {sortBy === opt.key && <span className="mr-2">●</span>}
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ══ Mobile Filter Bottom Sheet ══ */}
            <AnimatePresence>
                {showMobileFilters && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 bg-black/40"
                        onClick={() => setShowMobileFilters(false)}
                    >
                        <motion.div
                            initial={{ y: "100%" }}
                            animate={{ y: 0 }}
                            exit={{ y: "100%" }}
                            transition={{ type: "spring", damping: 30, stiffness: 300 }}
                            onClick={(e) => e.stopPropagation()}
                            className="absolute bottom-0 left-0 right-0 bg-background rounded-t-2xl max-h-[75vh] overflow-y-auto"
                        >
                            <div className="w-10 h-1 bg-foreground/20 rounded-full mx-auto mt-3" />
                            <div className="p-5">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="font-heading text-base text-foreground">{t("filters")}</h3>
                                    <button onClick={() => setShowMobileFilters(false)}>
                                        <svg className="w-5 h-5 text-foreground/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </div>

                                {/* Category */}
                                <h4 className="text-[11px] font-semibold text-foreground/50 uppercase tracking-wider mb-2">{t("category")}</h4>
                                <div className="grid grid-cols-2 gap-2 mb-4">
                                    {categories.map((cat) => (
                                        <button
                                            key={cat.id}
                                            onClick={() => toggleCategory(cat.id)}
                                            className={`text-left px-3 py-2 rounded-xl text-xs transition-all flex items-center gap-1 ${selectedCategories.has(cat.id)
                                                ? "bg-primary/10 text-primary font-medium border border-primary/30"
                                                : "bg-surface text-foreground/60 border border-primary/10"
                                                }`}
                                        >
                                            {cat.icon && <span>{cat.icon}</span>} {cat.name}
                                        </button>
                                    ))}
                                </div>

                                {/* Availability */}
                                <h4 className="text-[11px] font-semibold text-foreground/50 uppercase tracking-wider mb-2">{t("availability")}</h4>
                                <label className="flex items-center gap-2 mb-5 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={inStockOnly}
                                        onChange={(e) => setInStockOnly(e.target.checked)}
                                        className="w-3.5 h-3.5 rounded border-foreground/20 text-primary"
                                    />
                                    <span className="text-xs text-foreground/70">{t("inStockOnly")}</span>
                                </label>

                                {/* Actions */}
                                <div className="grid grid-cols-2 gap-3">
                                    <button onClick={clearFilters} className="btn-secondary text-xs py-2.5">{t("clearAll")}</button>
                                    <button onClick={() => setShowMobileFilters(false)} className="btn-primary text-xs py-2.5">
                                        {t("apply")} ({filteredProducts.length})
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

// ── Shop Product Card (Local to this file) ──
function ShopProductCard({ product, index }: { product: ProductWithRelations; index: number }) {
    const variants = product.variants || [];
    const prices = variants.map(v => v.price);
    const minPrice = prices.length > 0 ? Math.min(...prices) : 0;
    const maxPrice = prices.length > 0 ? Math.max(...prices) : 0;

    const weight = variants.length > 0 ? variants[0].label : "";
    const stock = variants.reduce((acc, v) => acc + (v.stock_qty || 0), 0);
    const inStock = stock > 0;
    
    const image = product.thumbnail_url || "/images/placeholder.png";
    const rating = product.rating || 0;
    const reviews = product.review_count || 0;

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.25, delay: Math.min(index * 0.03, 0.3) }}
        >
            <Link href={`/shop/${product.slug || product.id}`} className="product-card glass-card overflow-hidden group block">
                <div className="relative aspect-square overflow-hidden bg-grass-light dark:bg-surface">
                    <Image
                        src={image}
                        alt={product.name}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                        sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 22vw"
                    />
                    {product.badge && (
                        <span className={`absolute top-1.5 left-1.5 text-[9px] md:text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-full ${product.badge === "bestseller" ? "bg-primary text-white"
                            : product.badge === "new" ? "bg-amber-500 text-white"
                                : "bg-green-600 text-white"
                            }`}>
                            {product.badge === "bestseller" ? "Best" : product.badge === "new" ? "New" : "Organic"}
                        </span>
                    )}
                    {!inStock && (
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                            <span className="text-xs font-semibold text-white bg-black/60 px-3 py-1 rounded-full">Out of Stock</span>
                        </div>
                    )}
                </div>
                <div className="p-2.5 md:p-3">
                    <h3 className="font-semibold text-xs md:text-sm text-foreground leading-snug line-clamp-2">{product.name}</h3>
                    <p className="text-[10px] md:text-[11px] text-foreground/50 mt-0.5">{weight}</p>
                    <div className="flex items-center gap-0.5 mt-1">
                        {[...Array(5)].map((_, i) => (
                            <svg key={i} className={`w-2.5 h-2.5 ${i < Math.floor(rating) ? "text-amber-400" : "text-foreground/15"}`} fill="currentColor" viewBox="0 0 20 20">
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                        ))}
                        <span className="text-[9px] text-foreground/40 ml-0.5">({reviews})</span>
                    </div>
                    <div className="mt-1.5">
                        {minPrice === maxPrice ? (
                            <span className="text-sm md:text-base font-bold text-foreground">₹{minPrice}</span>
                        ) : (
                            <span className="text-sm md:text-base font-bold text-foreground">₹{minPrice} - ₹{maxPrice}</span>
                        )}
                    </div>
                </div>
            </Link>
        </motion.div>
    );
}

export default function ShopClient({ initialProducts, categories }: ShopClientProps) {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-background pt-24 flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
        }>
            <ShopContent initialProducts={initialProducts} categories={categories} />
        </Suspense>
    );
}
