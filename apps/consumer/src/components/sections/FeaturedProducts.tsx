"use client";

import { useState, useRef, useEffect } from "react";
import { motion, useInView } from "framer-motion";
import { useTranslations } from "next-intl";
import Image from "next/image";
import Link from "next/link";
import type { ProductWithRelations } from "@rangaa/shared";

// Helper to get price range
function getPriceRange(product: ProductWithRelations): { min: number; max: number } {
    if (!product.variants || product.variants.length === 0) return { min: 0, max: 0 };
    const prices = product.variants.map((v) => v.price);
    return { min: Math.min(...prices), max: Math.max(...prices) };
}

// Animated counter hook
function useCounter(target: number, duration = 2000, inView: boolean) {
    const [count, setCount] = useState(0);
    useEffect(() => {
        if (!inView) return;
        let start = 0;
        const step = Math.ceil(target / (duration / 16));
        const timer = setInterval(() => {
            start += step;
            if (start >= target) {
                setCount(target);
                clearInterval(timer);
            } else {
                setCount(start);
            }
        }, 16);
        return () => clearInterval(timer);
    }, [target, duration, inView]);
    return count;
}

export default function FeaturedProducts({ products }: { products: ProductWithRelations[] }) {
    const t = useTranslations("featured");
    const sectionRef = useRef<HTMLDivElement>(null);
    const isInView = useInView(sectionRef, { once: true, amount: 0.2 });

    const customerCount = useCounter(2500, 2000, isInView);
    const productCount = useCounter(60, 1500, isInView);
    const ratingAvg = useCounter(48, 1800, isInView); // 4.8 × 10

    // Top bestsellers sorted by reviews (social proof)
    const BESTSELLERS = [...products]
        .filter((p) => p.badge === "bestseller")
        .sort((a, b) => (b.review_count || 0) - (a.review_count || 0))
        .slice(0, 6);

    const HERO_PRODUCT = BESTSELLERS[0];
    const GRID_PRODUCTS = BESTSELLERS.slice(1, 5);

    if (!HERO_PRODUCT) {
        return null;
    }

    const heroPrice = getPriceRange(HERO_PRODUCT);
    const heroDiscount = HERO_PRODUCT.variants && HERO_PRODUCT.variants[0] && HERO_PRODUCT.variants[0].original_price 
        ? Math.round(((HERO_PRODUCT.variants[0].original_price - HERO_PRODUCT.variants[0].price) / HERO_PRODUCT.variants[0].original_price) * 100)
        : 0;

    return (
        <section ref={sectionRef} id="bestsellers" className="section-padding bg-background relative overflow-hidden">
            {/* Decorative background */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-primary/3 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
            <div className="absolute bottom-0 left-0 w-72 h-72 bg-amber-400/3 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl" />

            <div className="container-custom relative">
                {/* ── Section Header ── */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    viewport={{ once: true }}
                    className="text-center mb-8"
                >
                    <motion.span
                        initial={{ opacity: 0, scale: 0.8 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.4 }}
                        viewport={{ once: true }}
                        className="inline-flex items-center gap-2 bg-primary/10 text-primary text-xs font-bold uppercase tracking-[0.2em] px-4 py-1.5 rounded-full mb-3"
                    >
                        <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                        {t("label")}
                    </motion.span>
                    <h2 className="font-heading text-2xl md:text-4xl text-foreground">
                        {t("title")}
                    </h2>

                    {/* Social proof counters */}
                    <div className="flex items-center justify-center gap-6 md:gap-10 mt-4">
                        <div className="text-center">
                            <span className="text-xl md:text-2xl font-bold text-primary">{customerCount.toLocaleString()}+</span>
                            <p className="text-[10px] md:text-xs text-foreground/40 mt-0.5">Happy Customers</p>
                        </div>
                        <div className="w-px h-8 bg-foreground/10" />
                        <div className="text-center">
                            <span className="text-xl md:text-2xl font-bold text-primary">{productCount}+</span>
                            <p className="text-[10px] md:text-xs text-foreground/40 mt-0.5">Products</p>
                        </div>
                        <div className="w-px h-8 bg-foreground/10" />
                        <div className="text-center">
                            <span className="text-xl md:text-2xl font-bold text-primary">{(ratingAvg / 10).toFixed(1)}</span>
                            <div className="flex items-center gap-0.5 justify-center mt-0.5">
                                {[...Array(5)].map((_, i) => (
                                    <svg key={i} className="w-2.5 h-2.5 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                    </svg>
                                ))}
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* ── Hero + Grid Layout ── */}
                <div className="grid grid-cols-2 md:grid-cols-12 gap-3 md:gap-4">

                    {/* ── HERO FEATURED PRODUCT (large card) ── */}
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.6 }}
                        viewport={{ once: true }}
                        className="col-span-2 md:col-span-5 md:row-span-2"
                    >
                        <Link href={`/shop/${HERO_PRODUCT.slug}`} className="block relative group h-full">
                            <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-primary/5 to-amber-500/5 border border-primary/10 h-full min-h-[340px] md:min-h-[480px]">
                                {/* Image */}
                                <Image
                                    src={HERO_PRODUCT.thumbnail_url || "/images/placeholder.jpg"}
                                    alt={HERO_PRODUCT.name}
                                    fill
                                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                                    sizes="(max-width: 768px) 100vw, 40vw"
                                    priority
                                />
                                {/* Gradient overlay */}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                                {/* Top badges */}
                                <div className="absolute top-3 left-3 flex items-center gap-2">
                                    <span className="bg-primary text-white text-[10px] md:text-xs font-bold uppercase px-2.5 py-1 rounded-full shadow-lg shadow-primary/30">
                                        🏆 #1 Bestseller
                                    </span>
                                    {heroDiscount > 0 && (
                                        <span className="bg-red-500 text-white text-[10px] md:text-xs font-bold px-2 py-1 rounded-full">
                                            -{heroDiscount}% OFF
                                        </span>
                                    )}
                                </div>

                                {/* Bottom content */}
                                <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6">
                                    <div className="flex items-center gap-1.5 mb-1.5">
                                        {[...Array(5)].map((_, i) => (
                                            <svg key={i} className={`w-3.5 h-3.5 ${i < Math.floor(HERO_PRODUCT.rating || 5) ? "text-amber-400" : "text-white/20"}`} fill="currentColor" viewBox="0 0 20 20">
                                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                            </svg>
                                        ))}
                                        <span className="text-white/60 text-xs ml-1">{HERO_PRODUCT.rating || 5} ({HERO_PRODUCT.review_count || 0}+ reviews)</span>
                                    </div>
                                    <h3 className="font-heading text-xl md:text-2xl text-white font-bold">{HERO_PRODUCT.name}</h3>
                                    <p className="text-white/60 text-xs md:text-sm mt-1 line-clamp-2 max-w-sm">{HERO_PRODUCT.description}</p>
                                    <div className="flex items-center gap-3 mt-2.5">
                                        {heroPrice.min > 0 && heroPrice.min === heroPrice.max ? (
                                            <span className="text-xl md:text-2xl font-bold text-white">₹{heroPrice.min}</span>
                                        ) : heroPrice.min > 0 ? (
                                            <span className="text-xl md:text-2xl font-bold text-white">₹{heroPrice.min} - ₹{heroPrice.max}</span>
                                        ) : null}
                                    </div>

                                    {/* Trust badges row */}
                                    <div className="flex flex-wrap items-center gap-2 mt-3">
                                        {(HERO_PRODUCT.features || ["100% Organic", "Farm Fresh"]).slice(0, 3).map((badge) => (
                                            <span key={badge} className="text-[10px] md:text-[11px] text-white/70 bg-white/10 backdrop-blur-sm px-2 py-0.5 rounded-full">
                                                {badge}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </Link>
                    </motion.div>

                    {/* ── 4 Grid Products ── */}
                    {GRID_PRODUCTS.map((product, index) => (
                        <BestsellerCard key={product.id} product={product} index={index} />
                    ))}
                </div>

                {/* ── Trust Bar ── */}
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    viewport={{ once: true }}
                    className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3"
                >
                    {[
                        { icon: "🌿", title: "100% Organic", desc: "Certified pure & natural" },
                        { icon: "🚜", title: "Farm Direct", desc: "No middlemen, fresh daily" },
                        { icon: "🔬", title: "Lab Tested", desc: "Quality assured products" },
                        { icon: "📦", title: "Safe Delivery", desc: "Packed with care" },
                    ].map((item) => (
                        <div key={item.title} className="flex items-center gap-2.5 bg-surface rounded-xl border border-primary/5 px-3 py-2.5">
                            <span className="text-lg md:text-xl flex-shrink-0">{item.icon}</span>
                            <div>
                                <p className="text-xs font-semibold text-foreground">{item.title}</p>
                                <p className="text-[10px] text-foreground/40">{item.desc}</p>
                            </div>
                        </div>
                    ))}
                </motion.div>

                {/* ── View All ── */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.3 }}
                    viewport={{ once: true }}
                    className="text-center mt-6"
                >
                    <Link href="/shop" className="group inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white text-sm font-semibold px-6 py-3 rounded-full transition-all duration-200 active:scale-[0.97] shadow-lg shadow-primary/20">
                        <span>{t("viewAll")}</span>
                        <svg className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                    </Link>
                </motion.div>
            </div>
        </section>
    );
}

// ── Enhanced Bestseller Card ──
function BestsellerCard({ product, index }: { product: ProductWithRelations; index: number }) {
    const priceRange = getPriceRange(product);
    const discount = product.variants && product.variants[0] && product.variants[0].original_price
        ? Math.round(((product.variants[0].original_price - product.variants[0].price) / product.variants[0].original_price) * 100)
        : 0;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 + index * 0.08 }}
            viewport={{ once: true }}
            className="col-span-1 md:col-span-3 lg:col-span-3 xl:col-span-3 md:col-start-auto"
        >
            <Link href={`/shop/${product.slug}`} className="block group">
                <div className="relative rounded-xl overflow-hidden bg-surface border border-primary/5 hover:border-primary/20 transition-all duration-300 hover:shadow-lg hover:shadow-primary/5">
                    {/* Image */}
                    <div className="relative aspect-square overflow-hidden">
                        <Image
                            src={product.thumbnail_url || "/images/placeholder.jpg"}
                            alt={product.name}
                            fill
                            className="object-cover transition-transform duration-500 group-hover:scale-110"
                            sizes="(max-width: 640px) 45vw, 22vw"
                        />
                        {/* Hover overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                        {/* Rank badge */}
                        <div className="absolute top-2 left-2">
                            <span className="bg-primary/90 backdrop-blur-sm text-white text-[9px] md:text-[10px] font-bold uppercase px-2 py-0.5 rounded-full">
                                #{index + 2} Best
                            </span>
                        </div>

                        {/* Discount */}
                        {discount > 0 && (
                            <span className="absolute top-2 right-2 bg-red-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                                -{discount}%
                            </span>
                        )}
                    </div>

                    {/* Content */}
                    <div className="p-2.5 md:p-3">
                        <h4 className="font-semibold text-xs md:text-sm text-foreground leading-snug line-clamp-1">{product.name}</h4>

                        <div className="flex items-center gap-0.5 mt-1">
                            {[...Array(5)].map((_, i) => (
                                <svg key={i} className={`w-2.5 h-2.5 ${i < Math.floor(product.rating || 5) ? "text-amber-400" : "text-foreground/15"}`} fill="currentColor" viewBox="0 0 20 20">
                                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                            ))}
                            <span className="text-[9px] text-foreground/40 ml-0.5">({product.review_count || 0})</span>
                        </div>

                        <div className="flex items-center justify-between mt-1.5">
                            <div>
                                {priceRange.min > 0 && priceRange.min === priceRange.max ? (
                                    <span className="text-sm md:text-base font-bold text-foreground">₹{priceRange.min}</span>
                                ) : priceRange.min > 0 ? (
                                    <span className="text-sm md:text-base font-bold text-foreground">₹{priceRange.min}<span className="text-[10px] font-normal text-foreground/40"> - ₹{priceRange.max}</span></span>
                                ) : null}
                            </div>
                        </div>
                    </div>
                </div>
            </Link>
        </motion.div>
    );
}
