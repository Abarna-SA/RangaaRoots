"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";

interface WhyChooseUsProps {
    sectionData?: {
        title?: string;
        subtitle?: string;
        label?: string;
        config?: {
            pillars?: { icon: string; highlight: string; gradient: string; bgGlow: string }[];
            comparison?: { icon: string; label: string; us: string; them: string }[];
            certifications?: { icon: string; label: string }[];
        };
    } | null;
}

export default function WhyChooseUs({ sectionData }: WhyChooseUsProps) {
    const t = useTranslations("whyChooseUs");

    // Use database config for pillars if available, else use i18n
    const dbPillars = sectionData?.config?.pillars;
    const fallbackPillarCopy = [
        {
            title: t('usp.organic.title'),
            description: t('usp.organic.description'),
        },
        {
            title: t('usp.farmers.title'),
            description: t('usp.farmers.description'),
        },
        {
            title: t('usp.labTested.title'),
            description: t('usp.labTested.description'),
        },
        {
            title: t('usp.delivery.title'),
            description: t('usp.delivery.description'),
        },
    ];

    const pillars = dbPillars
        ? dbPillars.map((p, index) => ({
            icon: p.icon,
            title: fallbackPillarCopy[index]?.title || p.highlight || `Pillar ${index + 1}`,
            description: fallbackPillarCopy[index]?.description || '',
            highlight: p.highlight,
            gradient: p.gradient,
            bgGlow: p.bgGlow,
        }))
        : [
            {
                icon: '🌿',
                title: t('usp.organic.title'),
                description: t('usp.organic.description'),
                highlight: 'Zero chemicals',
                gradient: 'from-emerald-500 to-green-600',
                bgGlow: 'bg-emerald-500/5',
            },
            {
                icon: '👨‍🌾',
                title: t('usp.farmers.title'),
                description: t('usp.farmers.description'),
                highlight: '100+ families',
                gradient: 'from-amber-500 to-orange-600',
                bgGlow: 'bg-amber-500/5',
            },
            {
                icon: '🔬',
                title: t('usp.labTested.title'),
                description: t('usp.labTested.description'),
                highlight: 'FSSAI certified',
                gradient: 'from-blue-500 to-indigo-600',
                bgGlow: 'bg-blue-500/5',
            },
            {
                icon: '🚚',
                title: t('usp.delivery.title'),
                description: t('usp.delivery.description'),
                highlight: 'Pan-India',
                gradient: 'from-violet-500 to-purple-600',
                bgGlow: 'bg-violet-500/5',
            },
        ];

    return (
        <section id="whyus" className="section-padding bg-background relative overflow-hidden">
            {/* Decorative BG */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-primary/3 blur-3xl pointer-events-none" />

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
                        {t("title")} <span className="text-gradient">{t("titleHighlight")}</span>
                    </h2>
                </motion.div>

                {/* ── Comparison Strip — Us vs Others ── */}
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    viewport={{ once: true }}
                    className="max-w-2xl mx-auto mb-8"
                >
                    <div className="rounded-2xl overflow-hidden border border-primary/10 shadow-lg shadow-primary/5">
                        {/* Header Row */}
                        <div className="flex items-stretch">
                            <div className="w-[100px] md:w-[160px] flex-shrink-0 px-3 py-3.5 md:px-5 bg-surface/50 flex items-center">
                                <span className="text-[10px] md:text-xs font-bold text-foreground/30 uppercase tracking-widest">Compare</span>
                            </div>
                            <div className="flex-1 px-3 py-3.5 md:px-5 bg-gradient-to-r from-primary/10 to-primary/5 border-l border-primary/15">
                                <div className="flex items-center gap-2">
                                    <span className="w-5 h-5 md:w-6 md:h-6 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                                        <svg className="w-3 h-3 md:w-3.5 md:h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                        </svg>
                                    </span>
                                    <span className="text-xs md:text-sm font-bold text-primary">Rangaa Roots</span>
                                </div>
                            </div>
                            <div className="flex-1 px-3 py-3.5 md:px-5 bg-surface/30 border-l border-foreground/5">
                                <div className="flex items-center gap-2">
                                    <span className="w-5 h-5 md:w-6 md:h-6 rounded-full bg-foreground/10 flex items-center justify-center flex-shrink-0">
                                        <svg className="w-3 h-3 md:w-3.5 md:h-3.5 text-foreground/30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </span>
                                    <span className="text-xs md:text-sm font-medium text-foreground/35">Others</span>
                                </div>
                            </div>
                        </div>

                        {/* Data Rows */}
                        {[
                            { icon: "🌾", label: "Sourcing", us: "Direct from farmers", them: "Middlemen chain" },
                            { icon: "🧪", label: "Chemicals", us: "Zero pesticides", them: "Chemical additives" },
                            { icon: "🔬", label: "Testing", us: "Every batch tested", them: "Rarely tested" },
                            { icon: "⚙️", label: "Processing", us: "Traditional methods", them: "Machine processed" },
                            { icon: "📦", label: "Freshness", us: "Farm to home", them: "Months in storage" },
                        ].map((row, i) => (
                            <motion.div
                                key={row.label}
                                initial={{ opacity: 0 }}
                                whileInView={{ opacity: 1 }}
                                transition={{ duration: 0.3, delay: i * 0.06 }}
                                viewport={{ once: true }}
                                className={`flex items-stretch border-t border-foreground/5 hover:bg-primary/[0.02] transition-colors duration-200 ${i % 2 === 0 ? "bg-background" : "bg-surface/20"}`}
                            >
                                {/* Label cell */}
                                <div className="w-[100px] md:w-[160px] flex-shrink-0 px-3 py-3 md:px-5 md:py-3.5 flex items-center gap-2">
                                    <span className="w-6 h-6 md:w-7 md:h-7 rounded-lg bg-surface flex items-center justify-center flex-shrink-0 text-xs md:text-sm">{row.icon}</span>
                                    <span className="text-[10px] md:text-xs font-semibold text-foreground/70 leading-tight">{row.label}</span>
                                </div>

                                {/* Us cell */}
                                <div className="flex-1 px-3 py-3 md:px-5 md:py-3.5 border-l border-primary/5 bg-primary/[0.02]">
                                    <div className="flex items-center gap-2">
                                        <span className="w-4.5 h-4.5 md:w-5 md:h-5 rounded-full bg-emerald-500/15 flex items-center justify-center flex-shrink-0">
                                            <svg className="w-2.5 h-2.5 md:w-3 md:h-3 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3.5}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                            </svg>
                                        </span>
                                        <span className="text-[10px] md:text-xs text-foreground/80 font-medium leading-tight">{row.us}</span>
                                    </div>
                                </div>

                                {/* Them cell */}
                                <div className="flex-1 px-3 py-3 md:px-5 md:py-3.5 border-l border-foreground/5">
                                    <div className="flex items-center gap-2">
                                        <span className="w-4.5 h-4.5 md:w-5 md:h-5 rounded-full bg-red-500/10 flex items-center justify-center flex-shrink-0">
                                            <svg className="w-2.5 h-2.5 md:w-3 md:h-3 text-red-400/70" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3.5}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                            </svg>
                                        </span>
                                        <span className="text-[10px] md:text-xs text-foreground/35 leading-tight">{row.them}</span>
                                    </div>
                                </div>
                            </motion.div>
                        ))}

                        {/* Summary Score Row */}
                        <div className="flex items-stretch border-t-2 border-primary/15">
                            <div className="w-[100px] md:w-[160px] flex-shrink-0 px-3 py-3 md:px-5 bg-surface/50 flex items-center">
                                <span className="text-[10px] md:text-xs font-bold text-foreground/40 uppercase tracking-wider">Score</span>
                            </div>
                            <div className="flex-1 px-3 py-3 md:px-5 border-l border-primary/10 bg-primary/5">
                                <div className="flex items-center gap-1.5">
                                    <span className="text-sm md:text-base font-bold text-primary">5/5</span>
                                    <span className="text-[9px] md:text-[10px] text-primary/60 font-medium">Trusted</span>
                                </div>
                            </div>
                            <div className="flex-1 px-3 py-3 md:px-5 border-l border-foreground/5 bg-surface/30">
                                <div className="flex items-center gap-1.5">
                                    <span className="text-sm md:text-base font-bold text-foreground/25">0/5</span>
                                    <span className="text-[9px] md:text-[10px] text-foreground/20 font-medium">Risky</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* ── Trust Pillars ── */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                    {pillars.map((pillar, index) => (
                        <motion.div
                            key={`${pillar.title || pillar.highlight || pillar.icon}-${index}`}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4, delay: index * 0.08 }}
                            viewport={{ once: true }}
                            className={`group relative p-4 md:p-5 rounded-xl border border-primary/5 hover:border-primary/20 transition-all duration-300 ${pillar.bgGlow} hover:shadow-lg overflow-hidden`}
                        >
                            {/* Hover glow */}
                            <div className={`absolute -top-12 -right-12 w-24 h-24 rounded-full bg-gradient-to-br ${pillar.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-500 blur-2xl`} />

                            {/* Icon */}
                            <div className="relative">
                                <span className="text-2xl md:text-3xl">{pillar.icon}</span>

                                {/* Highlight badge */}
                                <span className={`mt-2 inline-block text-[9px] md:text-[10px] font-bold uppercase tracking-wider text-white px-2 py-0.5 rounded-full bg-gradient-to-r ${pillar.gradient}`}>
                                    {pillar.highlight}
                                </span>
                            </div>

                            <h3 className="font-semibold text-sm md:text-base text-foreground mt-2.5 leading-snug">
                                {pillar.title}
                            </h3>
                            <p className="text-[11px] md:text-xs text-foreground/50 mt-1.5 leading-relaxed line-clamp-3">
                                {pillar.description}
                            </p>
                        </motion.div>
                    ))}
                </div>

                {/* ── Certification Badges ── */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    viewport={{ once: true }}
                    className="mt-8 flex flex-wrap items-center justify-center gap-4 md:gap-8"
                >
                    {[
                        { icon: "🛡️", label: "FSSAI\nCertified" },
                        { icon: "🧪", label: "Lab\nTested" },
                        { icon: "🌱", label: "100%\nOrganic" },
                        { icon: "🤝", label: "Fair\nTrade" },
                        { icon: "📦", label: "Safe\nPackaging" },
                    ].map((cert) => (
                        <div key={cert.label} className="flex flex-col items-center gap-1 group">
                            <div className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-surface border-2 border-primary/10 group-hover:border-primary/30 flex items-center justify-center transition-all duration-200 group-hover:scale-105">
                                <span className="text-lg md:text-xl">{cert.icon}</span>
                            </div>
                            <span className="text-[9px] md:text-[10px] text-foreground/40 text-center font-medium leading-tight whitespace-pre-line">{cert.label}</span>
                        </div>
                    ))}
                </motion.div>
            </div>
        </section>
    );
}
