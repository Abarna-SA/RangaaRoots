"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";

interface HeritageBlockProps {
    sectionData?: {
        title?: string;
        subtitle?: string;
        label?: string;
        bg_image_url?: string;
        bg_image_alt?: string;
        config?: {
            description?: string;
            location?: string;
            stats?: { value: string; label: string; icon: string }[];
        };
    } | null;
}

export default function HeritageBlock({ sectionData }: HeritageBlockProps) {
    const ref = useRef(null);
    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ["start end", "end start"],
    });

    const bgY = useTransform(scrollYProgress, [0, 1], [0, -60]);
    const contentOpacity = useTransform(scrollYProgress, [0, 0.25, 0.75, 1], [0.4, 1, 1, 0.4]);
    const t = useTranslations("templeHeritage");

    // Use database values with fallbacks
    const bgImage = sectionData?.bg_image_url || '/images/temple+kollidam-bridge.png';
    const bgAlt = sectionData?.bg_image_alt || 'Srirangam Temple and Kollidam Bridge landscape';
    const heritageStats = sectionData?.config?.stats || [
        { value: '2000+', label: 'Years of Heritage', icon: '🏛️' },
        { value: '100%', label: 'Traditional Methods', icon: '🌿' },
        { value: '50+', label: 'Local Farmers', icon: '🧑‍🌾' },
        { value: 'Zero', label: 'Chemicals Used', icon: '🚫' },
    ];

    return (
        <section ref={ref} id="heritage" className="relative overflow-hidden">
            {/* ── Full-Bleed Temple Image with Parallax ── */}
            <motion.div style={{ y: bgY }} className="absolute inset-0 -top-16 -bottom-16 z-0">
                <Image
                    src={bgImage}
                    alt={bgAlt}
                    fill
                    className="object-cover object-center"
                    sizes="100vw"
                    quality={100}
                />
                {/* Very subtle overlay — just enough for text readability */}
                <div className="absolute inset-0 bg-gradient-to-b from-black/15 via-transparent to-black/35" />
            </motion.div>

            {/* ── Content ── */}
            <motion.div
                style={{ opacity: contentOpacity }}
                className="relative z-10"
            >
                {/* Top spacing */}
                <div className="pt-16 md:pt-24" />

                <div className="container-custom px-5 text-center">
                    {/* Decorative Om Symbol */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.5 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.6 }}
                        viewport={{ once: true }}
                        className="mb-6"
                    >
                        <div className="inline-flex items-center justify-center w-16 h-16 md:w-20 md:h-20 rounded-full bg-black/20 border border-white/15">
                            <span className="text-3xl md:text-4xl">🕉️</span>
                        </div>
                    </motion.div>

                    {/* Decorative lines flanking the label */}
                    <motion.div
                        initial={{ opacity: 0, width: 0 }}
                        whileInView={{ opacity: 1, width: "auto" }}
                        transition={{ duration: 0.8 }}
                        viewport={{ once: true }}
                        className="flex items-center justify-center gap-3 mb-6"
                    >
                        <div className="w-10 md:w-16 h-px bg-gradient-to-r from-transparent to-amber-400/50" />
                        <span className="text-[11px] md:text-xs font-bold uppercase tracking-[0.3em] text-amber-300/80">
                            Rooted in Heritage
                        </span>
                        <div className="w-10 md:w-16 h-px bg-gradient-to-l from-transparent to-amber-400/50" />
                    </motion.div>

                    {/* Main Quote */}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.1 }}
                        viewport={{ once: true }}
                        className="max-w-3xl mx-auto"
                    >
                        <h2 className="font-heading text-2xl sm:text-3xl md:text-4xl lg:text-5xl text-white leading-snug md:leading-snug drop-shadow-2xl">
                            &ldquo;{t("quote1")}
                            <br className="hidden sm:block" />
                            <span className="text-amber-200 drop-shadow-lg">{t("quote2")}&rdquo;</span>
                        </h2>
                    </motion.div>

                    {/* Description */}
                    <motion.p
                        initial={{ opacity: 0, y: 15 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.3 }}
                        viewport={{ once: true }}
                        className="mt-5 md:mt-6 text-white/60 text-sm md:text-base max-w-xl mx-auto leading-relaxed"
                    >
                        {t("description")}
                    </motion.p>

                    {/* Location Badge */}
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: 0.4 }}
                        viewport={{ once: true }}
                        className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-black/20 border border-white/15 rounded-full"
                    >
                        <span className="text-sm">📍</span>
                        <span className="text-white/70 text-xs md:text-sm font-medium">{t("location")}</span>
                    </motion.div>
                </div>

                {/* ── Heritage Stats Bar ── */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.3 }}
                    viewport={{ once: true }}
                    className="mt-12 md:mt-16"
                >
                    <div className="container-custom px-5">
                        <div className="grid grid-cols-4 gap-2 md:gap-3 max-w-2xl mx-auto">
                            {heritageStats.map((stat, i) => (
                                <motion.div
                                    key={stat.label}
                                    initial={{ opacity: 0, y: 10 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.3, delay: 0.3 + i * 0.06 }}
                                    viewport={{ once: true }}
                                    className="text-center py-2 px-2 bg-black/20 border border-white/10 rounded-lg"
                                >
                                    <span className="text-sm md:text-base">{stat.icon}</span>
                                    <p className="text-xs md:text-sm font-bold text-white mt-0.5">{stat.value}</p>
                                    <p className="text-[8px] md:text-[10px] text-white/40 leading-tight">{stat.label}</p>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </motion.div>

                {/* Bottom spacing */}
                <div className="pb-16 md:pb-24" />
            </motion.div>

            {/* Bottom fade to next section */}
            <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-background to-transparent z-20" />
            {/* Top fade from previous section */}
            <div className="absolute top-0 left-0 right-0 h-20 bg-gradient-to-b from-background to-transparent z-20" />
        </section>
    );
}
