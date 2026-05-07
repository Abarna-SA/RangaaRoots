"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslations } from "next-intl";

interface Review {
    name: string;
    location: string;
    rating: number;
    text: string;
    product: string;
    initials: string;
    color: string;
}

interface TestimonialData {
    id?: string;
    customer_name: string;
    location?: string | null;
    rating: number;
    message: string;
    product_tag?: string;
    initials?: string;
    avatar_color?: string;
}

interface TestimonialsProps {
    reviews?: TestimonialData[];
    sectionData?: {
        title?: string;
        config?: {
            aggregate_rating?: string;
            review_count_display?: string;
        };
    } | null;
}

export default function Testimonials({ reviews: externalReviews, sectionData }: TestimonialsProps) {
    const [activeIndex, setActiveIndex] = useState(0);
    const t = useTranslations("testimonials");

    // Map from DB testimonials or fallback to i18n
    const reviews: Review[] = (externalReviews && externalReviews.length > 0)
        ? externalReviews.map(r => ({
            name: r.customer_name,
            location: r.location || '',
            rating: r.rating,
            text: r.message,
            product: r.product_tag || '',
            initials: r.initials || r.customer_name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2),
            color: r.avatar_color || 'from-emerald-500 to-green-600',
        }))
        : [
            { name: t('review1.name'), location: t('review1.location'), rating: 5, text: t('review1.text'), product: t('review1.product'), initials: 'PS', color: 'from-rose-500 to-pink-600' },
            { name: t('review2.name'), location: t('review2.location'), rating: 5, text: t('review2.text'), product: t('review2.product'), initials: 'KR', color: 'from-blue-500 to-indigo-600' },
            { name: t('review3.name'), location: t('review3.location'), rating: 5, text: t('review3.text'), product: t('review3.product'), initials: 'MD', color: 'from-emerald-500 to-green-600' },
            { name: t('review4.name'), location: t('review4.location'), rating: 4, text: t('review4.text'), product: t('review4.product'), initials: 'SK', color: 'from-amber-500 to-orange-600' },
            { name: t('review5.name'), location: t('review5.location'), rating: 5, text: t('review5.text'), product: t('review5.product'), initials: 'LN', color: 'from-violet-500 to-purple-600' },
        ];

    const aggregateRating = sectionData?.config?.aggregate_rating || '4.8';
    const reviewCountDisplay = sectionData?.config?.review_count_display || 'from 500+ reviews';

    // Auto-rotate
    const next = useCallback(() => {
        setActiveIndex((prev) => (prev + 1) % reviews.length);
    }, [reviews.length]);

    useEffect(() => {
        const timer = setInterval(next, 5000);
        return () => clearInterval(timer);
    }, [next]);

    const activeReview = reviews[activeIndex];

    return (
        <section id="testimonials" className="section-padding bg-background relative overflow-hidden">
            {/* Decorative */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-amber-400/3 rounded-full translate-x-1/3 -translate-y-1/3 blur-3xl" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary/3 rounded-full -translate-x-1/3 translate-y-1/3 blur-3xl" />

            <div className="container-custom relative">
                {/* ── Section Header ── */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    viewport={{ once: true }}
                    className="text-center mb-6"
                >
                    <motion.span
                        initial={{ opacity: 0, scale: 0.8 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.4 }}
                        viewport={{ once: true }}
                        className="inline-flex items-center gap-2 bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-bold uppercase tracking-[0.2em] px-4 py-1.5 rounded-full mb-3"
                    >
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                        {t("label")}
                    </motion.span>
                    <h2 className="font-heading text-2xl md:text-4xl text-foreground">
                        {t("title")}
                    </h2>

                    {/* Aggregate rating */}
                    <div className="flex items-center justify-center gap-3 mt-3">
                        <div className="flex items-center gap-0.5">
                            {[...Array(5)].map((_, i) => (
                                <svg key={i} className="w-4 h-4 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                            ))}
                        </div>
                        <span className="text-sm font-bold text-foreground">{aggregateRating}</span>
                        <span className="text-xs text-foreground/40">{reviewCountDisplay}</span>
                    </div>
                </motion.div>

                {/* ── Hero Testimonial (Active) ── */}
                <div className="relative max-w-2xl mx-auto mb-6">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeIndex}
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -15 }}
                            transition={{ duration: 0.4 }}
                            className="relative rounded-2xl border border-primary/10 bg-surface p-6 md:p-8 shadow-lg shadow-primary/5"
                        >
                            {/* Large quote mark */}
                            <div className="absolute top-4 right-5 text-5xl md:text-6xl text-primary/8 font-heading leading-none select-none">&ldquo;</div>

                            {/* Stars + verified */}
                            <div className="flex items-center gap-3 mb-4">
                                <div className="flex items-center gap-0.5">
                                    {[...Array(5)].map((_, i) => (
                                        <svg key={i} className={`w-4 h-4 ${i < activeReview.rating ? "text-amber-400" : "text-foreground/10"}`} fill="currentColor" viewBox="0 0 20 20">
                                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                        </svg>
                                    ))}
                                </div>
                                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                    </svg>
                                    Verified Buyer
                                </span>
                            </div>

                            {/* Quote text */}
                            <p className="text-sm md:text-base text-foreground/70 leading-relaxed italic relative z-10">
                                &ldquo;{activeReview.text}&rdquo;
                            </p>

                            {/* Product tag */}
                            <div className="mt-4">
                                <span className="text-[10px] md:text-xs bg-primary/8 text-primary px-2.5 py-1 rounded-full font-medium">
                                    🌿 {activeReview.product}
                                </span>
                            </div>

                            {/* Author */}
                            <div className="flex items-center gap-3 mt-4 pt-4 border-t border-foreground/5">
                                <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${activeReview.color} flex items-center justify-center shadow-sm`}>
                                    <span className="text-xs font-bold text-white">{activeReview.initials}</span>
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-foreground">{activeReview.name}</p>
                                    <p className="text-xs text-foreground/40 flex items-center gap-1">
                                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                        </svg>
                                        {activeReview.location}
                                    </p>
                                </div>
                            </div>

                            {/* Auto-progress bar */}
                            <motion.div
                                className="absolute bottom-0 left-0 h-[3px] bg-gradient-to-r from-primary to-primary/50 rounded-b-2xl"
                                initial={{ width: "0%" }}
                                animate={{ width: "100%" }}
                                transition={{ duration: 5, ease: "linear" }}
                                key={`progress-${activeIndex}`}
                            />
                        </motion.div>
                    </AnimatePresence>
                </div>

                {/* ── Reviewer Selector Pills ── */}
                <div className="flex items-center justify-center gap-2 flex-wrap">
                    {reviews.map((review, i) => (
                        <button
                            key={review.name}
                            onClick={() => setActiveIndex(i)}
                            className={`flex items-center gap-2 px-3 py-2 rounded-full border transition-all duration-300 ${i === activeIndex
                                ? "border-primary/20 bg-primary/5 shadow-sm"
                                : "border-transparent bg-surface/50 hover:bg-surface"
                                }`}
                        >
                            <div className={`w-6 h-6 rounded-full bg-gradient-to-br ${review.color} flex items-center justify-center flex-shrink-0`}>
                                <span className="text-[8px] font-bold text-white">{review.initials}</span>
                            </div>
                            <span className={`text-[10px] md:text-xs font-medium transition-colors duration-200 ${i === activeIndex ? "text-foreground" : "text-foreground/40"}`}>
                                {review.name.split(" ")[0]}
                            </span>
                        </button>
                    ))}
                </div>

                {/* ── Trust Proof Strip ── */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    viewport={{ once: true }}
                    className="mt-8 flex flex-wrap items-center justify-center gap-4 md:gap-8"
                >
                    {[
                        { stat: "500+", label: "Happy Reviews" },
                        { stat: "4.8★", label: "Average Rating" },
                        { stat: "98%", label: "Would Recommend" },
                        { stat: "12+", label: "Cities Served" },
                    ].map((item) => (
                        <div key={item.label} className="text-center">
                            <p className="text-base md:text-lg font-bold text-primary">{item.stat}</p>
                            <p className="text-[9px] md:text-[10px] text-foreground/35 font-medium">{item.label}</p>
                        </div>
                    ))}
                </motion.div>
            </div>
        </section>
    );
}
