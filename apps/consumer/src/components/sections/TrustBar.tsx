"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";

interface TrustBarProps {
    sectionData?: {
        config?: { badges?: { icon: string; text_key: string }[] };
    } | null;
    compact?: boolean;
}

export default function TrustBar({ sectionData, compact = false }: TrustBarProps) {
    const t = useTranslations("trustBar");

    // Use config from DB if available, otherwise use default badge list
    const badgeConfig = sectionData?.config?.badges || [
        { icon: "🛡️", text_key: "fssai" },
        { icon: "🌿", text_key: "organic" },
        { icon: "⭐", text_key: "happyFamilies" },
        { icon: "👨‍🌾", text_key: "farmers" },
        { icon: "🚚", text_key: "freeDelivery" },
    ];

    const badges = badgeConfig.map(b => ({
        icon: b.icon,
        text: t(b.text_key),
    }));

    // Double the badges array for seamless loop
    const marqueeItems = [...badges, ...badges];

    return (
        <section className={`relative overflow-hidden border-primary/10 bg-background ${compact ? "border-t-0 border-b" : "border-b"}`}>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_50%,rgba(76,175,80,0.12),transparent_28%),linear-gradient(90deg,rgba(232,245,233,0.72),rgba(255,255,255,0.7),rgba(232,245,233,0.72))] dark:bg-[radial-gradient(circle_at_20%_50%,rgba(76,175,80,0.16),transparent_30%),linear-gradient(90deg,rgba(26,61,43,0.82),rgba(15,42,29,0.88),rgba(26,61,43,0.82))]" />
            <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
                viewport={{ once: true }}
                className={`relative ${compact ? "py-2" : "py-4 md:py-5"}`}
            >
                <div className="marquee-container">
                    <div className={`marquee-track ${compact ? "gap-2" : "gap-3"}`}>
                        {marqueeItems.map((badge, index) => (
                            <div
                                key={`${badge.text}-${index}`}
                                className={`flex items-center rounded-full border border-primary/15 bg-white/70 shadow-[0_10px_30px_rgba(15,42,29,0.08)] backdrop-blur-xl dark:bg-white/10 ${
                                    compact ? "gap-2 px-3 py-1.5 md:px-4" : "gap-3 px-4 py-2.5 md:px-5"
                                }`}
                            >
                                <span className={`flex items-center justify-center rounded-full bg-primary/10 ring-1 ring-primary/10 ${
                                    compact ? "h-7 w-7 text-sm md:h-8 md:w-8 md:text-base" : "h-9 w-9 text-lg md:h-10 md:w-10 md:text-xl"
                                }`}>{badge.icon}</span>
                                <span className={`whitespace-nowrap font-semibold text-foreground/75 ${
                                    compact ? "text-xs md:text-sm" : "text-sm md:text-base"
                                }`}>
                                    {badge.text}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </motion.div>
        </section>
    );
}
