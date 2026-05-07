"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useSiteConfig } from "@/components/providers/SiteConfigProvider";

interface JoinCommunityProps {
    sectionData?: {
        title?: string;
        label?: string;
        bg_image_url?: string;
        bg_image_alt?: string;
        config?: {
            perks?: { icon: string; title: string; desc: string }[];
            social_proof?: { icon: string; value: string; label: string }[];
        };
    } | null;
}

export default function JoinCommunity({ sectionData }: JoinCommunityProps) {
    const t = useTranslations("joinCommunity");
    const { whatsapp } = useSiteConfig();
    const ref = useRef<HTMLDivElement>(null);
    const isInView = useInView(ref, { once: true, amount: 0.3 });

    // Dynamic perks from DB or fallback
    const perks = sectionData?.config?.perks || [
        { icon: '🎁', title: 'Exclusive Offers', desc: 'Members-only discounts & early access' },
        { icon: '🌾', title: 'Fresh Launches', desc: 'Be first to try new products' },
        { icon: '📖', title: 'Farm Recipes', desc: 'Seasonal recipes from our community' },
        { icon: '📦', title: 'Free Delivery', desc: 'On orders above ₹499 for members' },
    ];

    const bgImage = sectionData?.bg_image_url || '/images/scroll-story-cinematic-frame.png';
    const bgAlt = sectionData?.bg_image_alt || 'Farm background';
    const communityMessage = encodeURIComponent(whatsapp.group_welcome_message);
    const communityLink = `https://wa.me/${whatsapp.phone_number}?text=${communityMessage}`;

    return (
        <section ref={ref} id="community" className="section-padding relative overflow-hidden">
            {/* Background Image */}
            <div className="absolute inset-0 z-0">
                <Image
                    src={bgImage}
                    alt={bgAlt}
                    fill
                    className="object-cover object-center opacity-15 dark:opacity-10"
                    quality={80}
                />
                <div className="absolute inset-0 bg-gradient-to-b from-grass-light via-grass-light/95 to-grass-light dark:from-surface dark:via-surface/95 dark:to-surface" />
            </div>

            <div className="container-custom relative z-10">
                <div className="max-w-2xl mx-auto">
                    {/* ── Header ── */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        viewport={{ once: true }}
                        className="text-center mb-6"
                    >
                        {/* Stacked member avatars */}
                        <div className="flex items-center justify-center mb-4">
                            <div className="flex -space-x-2">
                                {["PS", "KR", "MD", "SK", "LN"].map((initials, i) => (
                                    <motion.div
                                        key={initials}
                                        initial={{ opacity: 0, scale: 0 }}
                                        animate={isInView ? { opacity: 1, scale: 1 } : {}}
                                        transition={{ duration: 0.3, delay: i * 0.08 }}
                                        className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-emerald-600 flex items-center justify-center border-2 border-grass-light dark:border-surface"
                                    >
                                        <span className="text-[8px] font-bold text-white">{initials}</span>
                                    </motion.div>
                                ))}
                                <motion.div
                                    initial={{ opacity: 0, scale: 0 }}
                                    animate={isInView ? { opacity: 1, scale: 1 } : {}}
                                    transition={{ duration: 0.3, delay: 0.4 }}
                                    className="w-8 h-8 rounded-full bg-primary/10 backdrop-blur-sm flex items-center justify-center border-2 border-grass-light dark:border-surface"
                                >
                                    <span className="text-[8px] font-bold text-primary">+2K</span>
                                </motion.div>
                            </div>
                        </div>

                        <motion.span
                            initial={{ opacity: 0, scale: 0.8 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.4 }}
                            viewport={{ once: true }}
                            className="inline-flex items-center gap-2 bg-primary/10 text-primary text-xs font-bold uppercase tracking-[0.15em] px-4 py-1.5 rounded-full mb-3"
                        >
                            <span className="w-1.5 h-1.5 rounded-full bg-[#25D366] animate-pulse" />
                            {whatsapp.group_member_count} Members
                        </motion.span>

                        <h2 className="font-heading text-2xl md:text-4xl text-foreground">
                            {t("title")}
                        </h2>
                        <p className="text-sm md:text-base text-foreground/50 mt-2 leading-relaxed">
                            {t("description")}
                        </p>
                    </motion.div>

                    {/* ── Perks Grid ── */}
                    <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                        viewport={{ once: true }}
                        className="grid grid-cols-2 gap-2.5 mb-6"
                    >
                        {perks.map((perk, i) => (
                            <motion.div
                                key={perk.title}
                                initial={{ opacity: 0, y: 10 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.3, delay: 0.15 + i * 0.06 }}
                                viewport={{ once: true }}
                                className="flex items-start gap-2.5 bg-surface border border-primary/8 rounded-xl px-3.5 py-3 hover:border-primary/15 transition-colors duration-200"
                            >
                                <span className="text-lg flex-shrink-0 mt-0.5">{perk.icon}</span>
                                <div>
                                    <p className="text-xs font-semibold text-foreground">{perk.title}</p>
                                    <p className="text-[10px] text-foreground/40 leading-snug mt-0.5">{perk.desc}</p>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>

                    {/* ── CTA Section ── */}
                    <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                        viewport={{ once: true }}
                        className="bg-surface border border-primary/10 rounded-2xl p-5 md:p-6 shadow-sm"
                    >
                        {/* WhatsApp CTA — Primary */}
                        <a
                            href={communityLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full flex items-center justify-center gap-2.5 bg-[#25D366] hover:bg-[#1fba59] text-white font-semibold py-3.5 px-6 rounded-xl shadow-lg shadow-[#25D366]/25 transition-all duration-200 active:scale-[0.97] text-sm md:text-base"
                        >
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                            </svg>
                            {t("whatsappCta")}
                        </a>

                        {/* Divider */}
                        <div className="flex items-center gap-4 my-4">
                            <div className="flex-1 h-px bg-foreground/10" />
                            <span className="text-[10px] text-foreground/30 uppercase tracking-wider font-medium">{t("or")}</span>
                            <div className="flex-1 h-px bg-foreground/10" />
                        </div>

                        {/* Email Signup */}
                        <form
                            onSubmit={(e) => e.preventDefault()}
                            className="flex flex-col sm:flex-row gap-2"
                        >
                            <input
                                type="email"
                                placeholder={t("emailPlaceholder")}
                                className="flex-1 min-w-0 px-4 py-3 rounded-xl bg-background border border-primary/15 text-foreground placeholder:text-foreground/30 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/30 transition-all"
                            />
                            <button
                                type="submit"
                                className="px-5 py-3 rounded-xl bg-primary/10 hover:bg-primary/15 border border-primary/15 text-primary text-sm font-semibold transition-all duration-200 active:scale-[0.97] whitespace-nowrap"
                            >
                                {t("subscribe")}
                            </button>
                        </form>

                        <p className="text-[9px] text-foreground/25 mt-3 text-center">
                            {t("privacy")}
                        </p>
                    </motion.div>

                    {/* ── Social Proof ── */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        transition={{ duration: 0.5, delay: 0.3 }}
                        viewport={{ once: true }}
                        className="mt-5 flex items-center justify-center gap-6 md:gap-10"
                    >
                        {[
                            { icon: "💬", value: "Active Daily", label: "Community Chat" },
                            { icon: "🎉", value: "Weekly", label: "Exclusive Deals" },
                            { icon: "🌿", value: "Monthly", label: "Farm Updates" },
                        ].map((item) => (
                            <div key={item.label} className="text-center">
                                <span className="text-lg">{item.icon}</span>
                                <p className="text-[10px] md:text-xs font-semibold text-foreground/70 mt-0.5">{item.value}</p>
                                <p className="text-[8px] md:text-[9px] text-foreground/35">{item.label}</p>
                            </div>
                        ))}
                    </motion.div>
                </div>
            </div>
        </section>
    );
}
