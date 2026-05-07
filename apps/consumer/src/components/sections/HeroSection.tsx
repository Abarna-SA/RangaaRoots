"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useSiteConfig } from "@/components/providers/SiteConfigProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import TrustBar from "@/components/sections/TrustBar";

interface HeroSectionProps {
    trustBarSectionData?: {
        config?: { badges?: { icon: string; text_key: string }[] };
    } | null;
}

export default function HeroSection({ trustBarSectionData }: HeroSectionProps) {
    const ref = useRef(null);
    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ["start start", "end start"],
    });

    const y = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);
    const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

    const t = useTranslations("hero");
    const tCommon = useTranslations("common");
    const { hero } = useSiteConfig();
    const { locale } = useLanguage();
    const isTamil = locale === "ta";

    // English uses database-managed hero copy. Tamil uses translated storefront copy.
    const heroTitle = isTamil ? t("title") : hero?.title || t("title");
    const heroSubtitle = isTamil ? t("subtitle") : hero?.subtitle || t("subtitle");
    const heroTagline = isTamil ? t("tagline") : hero?.tagline || t("tagline");
    const heroQuote = isTamil ? t("quote") : hero?.quote || t("quote");
    const bgImage = hero?.bg_image_url || '/images/farmland-bg.png';
    const bgAlt = hero?.bg_image_alt || 'Lush green paddy fields in Tamil Nadu';
    const ctaPrimaryText = isTamil ? t("shopNow") : hero?.cta_primary_text || t("shopNow");
    const ctaPrimaryLink = hero?.cta_primary_link || '#products';
    const ctaSecondaryText = isTamil ? t("ourStory") : hero?.cta_secondary_text || t("ourStory");
    const ctaSecondaryLink = hero?.cta_secondary_link || '#story';

    return (
        <section
            ref={ref}
            className="relative z-10 flex min-h-[100svh] items-center overflow-hidden pb-16 pt-20 md:pt-24"
        >
            {/* Background Image with subtle Parallax */}
            <motion.div
                style={{ y }}
                className="absolute inset-0 z-0"
            >
                <Image
                    src={bgImage}
                    alt={bgAlt}
                    fill
                    priority
                    className="object-cover object-center"
                    sizes="100vw"
                />
                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-hero" />
                <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(250,250,247,0.94)_0%,rgba(250,250,247,0.72)_42%,rgba(250,250,247,0.22)_100%)] dark:bg-[linear-gradient(90deg,rgba(15,42,29,0.96)_0%,rgba(15,42,29,0.78)_46%,rgba(15,42,29,0.28)_100%)]" />
            </motion.div>

            {/* Content */}
            <motion.div
                style={{ opacity }}
                className="container-custom relative z-10 px-5"
            >
                {/* Main Headline */}
                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.15 }}
                    className={`max-w-4xl font-bold tracking-normal text-foreground ${
                        isTamil
                            ? "font-body text-[clamp(2rem,6.2vw,4.8rem)] leading-[1.14]"
                            : "font-heading text-[clamp(2.55rem,8vw,6.6rem)] leading-[0.98]"
                    }`}
                >
                    {heroTitle}
                    <br />
                    <span className="text-gradient">{heroSubtitle}</span>
                </motion.h1>

                {/* Tagline */}
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.25 }}
                    className="mt-6 max-w-2xl text-base leading-7 text-foreground/70 md:text-xl md:leading-8"
                >
                    {heroTagline}
                </motion.p>

                {/* Quote */}
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.35 }}
                    className="mt-4 max-w-2xl text-sm font-semibold tracking-wide text-primary md:text-base"
                >
                    &ldquo;{heroQuote}&rdquo;
                </motion.p>

                {/* CTAs */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.45 }}
                    className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center"
                >
                    <Link href={ctaPrimaryLink} className="btn-primary inline-flex min-h-12 items-center justify-center gap-2 text-base shadow-[0_18px_45px_rgba(46,125,50,0.28)]">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                        </svg>
                        {ctaPrimaryText}
                    </Link>
                    {ctaSecondaryText && (
                        <Link href={ctaSecondaryLink} className="btn-secondary inline-flex min-h-12 items-center justify-center text-base backdrop-blur-xl">
                            {ctaSecondaryText}
                        </Link>
                    )}
                </motion.div>

            </motion.div>

            {/* Scroll Indicator */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.2 }}
                className="absolute bottom-16 left-1/2 z-10 hidden -translate-x-1/2 sm:block"
            >
                <div className="flex flex-col items-center gap-1.5 text-foreground/40">
                    <span className="text-xs">{tCommon("scrollToExplore")}</span>
                    <svg
                        className="w-5 h-5 animate-bounce-slow"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 14l-7 7m0 0l-7-7m7 7V3"
                        />
                    </svg>
                </div>
            </motion.div>

            <div className="absolute inset-x-0 bottom-0 z-20">
                <TrustBar sectionData={trustBarSectionData} compact />
            </div>
        </section>
    );
}
