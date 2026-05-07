"use client";

import { useRef, useState, useEffect } from "react";
import { motion, useInView } from "framer-motion";
import { useTranslations } from "next-intl";

interface QualityStep {
    id?: string;
    step_number?: string;
    title: string;
    description: string;
    icon: string;
    accent_color: string;
    stat_value?: string | null;
    stat_label?: string | null;
}

interface QualityPromiseProps {
    steps?: QualityStep[];
}

export default function QualityPromise({ steps: externalSteps }: QualityPromiseProps) {
    const scrollRef = useRef<HTMLDivElement>(null);
    const [activeIndex, setActiveIndex] = useState(0);
    const sectionRef = useRef<HTMLDivElement>(null);
    const isInView = useInView(sectionRef, { once: true, amount: 0.3 });
    const t = useTranslations("quality");

    const steps = (externalSteps && externalSteps.length > 0) ? externalSteps.map(s => ({
        icon: s.icon, number: s.step_number || '01', title: s.title, description: s.description,
        gradient: s.accent_color, bg: `bg-${s.accent_color.split(' ')[0].replace('from-', '')}/10`,
        stat: s.stat_value || '', statLabel: s.stat_label || '',
    })) : [
        {
            icon: '🌱', number: '01', title: t('steps.sourcing.title'), description: t('steps.sourcing.description'),
            gradient: 'from-emerald-500 to-green-600', bg: 'bg-emerald-500/10', stat: '100+', statLabel: 'Farmers',
        },
        {
            icon: '🔬', number: '02', title: t('steps.control.title'), description: t('steps.control.description'),
            gradient: 'from-blue-500 to-indigo-600', bg: 'bg-blue-500/10', stat: 'Every', statLabel: 'Batch',
        },
        {
            icon: '♻️', number: '03', title: t('steps.sustainability.title'), description: t('steps.sustainability.description'),
            gradient: 'from-teal-500 to-cyan-600', bg: 'bg-teal-500/10', stat: 'Zero', statLabel: 'Waste',
        },
        {
            icon: '📈', number: '04', title: t('steps.improvement.title'), description: t('steps.improvement.description'),
            gradient: 'from-amber-500 to-orange-600', bg: 'bg-amber-500/10', stat: '5+', statLabel: 'Years',
        },
    ];

    // Track active slide on mobile
    useEffect(() => {
        const el = scrollRef.current;
        if (!el) return;
        const handleScroll = () => {
            const scrollLeft = el.scrollLeft;
            const cardWidth = el.firstElementChild?.clientWidth || 250;
            const gap = 12;
            const index = Math.round(scrollLeft / (cardWidth + gap));
            setActiveIndex(Math.min(index, steps.length - 1));
        };
        el.addEventListener("scroll", handleScroll, { passive: true });
        return () => el.removeEventListener("scroll", handleScroll);
    }, [steps.length]);

    return (
        <section ref={sectionRef} id="quality" className="section-padding bg-background relative overflow-hidden">
            {/* Decorative */}
            <div className="absolute top-0 left-0 w-80 h-80 bg-primary/3 rounded-full -translate-x-1/3 -translate-y-1/3 blur-3xl" />
            <div className="absolute bottom-0 right-0 w-64 h-64 bg-amber-400/3 rounded-full translate-x-1/3 translate-y-1/3 blur-3xl" />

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
                    <p className="text-foreground/50 mt-2 max-w-md mx-auto text-sm leading-relaxed">
                        {t("description")}
                    </p>
                </motion.div>

                {/* ── Mobile: Tap-to-expand Accordion ── */}
                <div className="flex flex-col gap-2 md:hidden">
                    {steps.map((step, index) => {
                        const isActive = activeIndex === index;
                        return (
                            <motion.div
                                key={step.number}
                                initial={{ opacity: 0, y: 10 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.3, delay: index * 0.06 }}
                                viewport={{ once: true }}
                                onClick={() => setActiveIndex(index)}
                                className={`relative rounded-xl border overflow-hidden cursor-pointer transition-all duration-300 ${isActive
                                        ? "border-primary/20 bg-surface shadow-md shadow-primary/5"
                                        : "border-foreground/5 bg-surface/50"
                                    }`}
                            >
                                {/* Left accent bar */}
                                <div className={`absolute top-0 left-0 bottom-0 w-1 bg-gradient-to-b ${step.gradient} transition-opacity duration-300 ${isActive ? "opacity-100" : "opacity-0"}`} />

                                {/* Progress fill */}
                                {isActive && (
                                    <motion.div
                                        className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r ${step.gradient}`}
                                        initial={{ scaleX: 0 }}
                                        animate={{ scaleX: 1 }}
                                        transition={{ duration: 3, ease: "linear" }}
                                        style={{ transformOrigin: "left" }}
                                        onAnimationComplete={() => {
                                            if (activeIndex < steps.length - 1) setActiveIndex(activeIndex + 1);
                                        }}
                                    />
                                )}

                                <div className="px-4 py-3 pl-5">
                                    {/* Header row — always visible */}
                                    <div className="flex items-center gap-3">
                                        <div className={`w-9 h-9 rounded-lg flex-shrink-0 flex items-center justify-center transition-all duration-300 ${isActive ? step.bg : "bg-foreground/5"}`}>
                                            <span className={`transition-all duration-300 ${isActive ? "text-lg" : "text-sm"}`}>{step.icon}</span>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                                <h3 className={`font-semibold leading-tight transition-all duration-300 ${isActive ? "text-sm text-foreground" : "text-xs text-foreground/60"}`}>
                                                    {step.title}
                                                </h3>
                                                <span className={`text-[8px] font-mono font-bold uppercase tracking-widest flex-shrink-0 ${isActive ? "text-primary" : "text-foreground/25"}`}>
                                                    {step.number}
                                                </span>
                                            </div>
                                        </div>
                                        {/* Expand indicator */}
                                        <svg className={`w-4 h-4 flex-shrink-0 text-foreground/20 transition-transform duration-300 ${isActive ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </div>

                                    {/* Expanded content */}
                                    <motion.div
                                        initial={false}
                                        animate={{ height: isActive ? "auto" : 0, opacity: isActive ? 1 : 0 }}
                                        transition={{ duration: 0.3, ease: "easeInOut" }}
                                        className="overflow-hidden"
                                    >
                                        <p className="text-[11px] text-foreground/50 leading-relaxed mt-2 pr-8">
                                            {step.description}
                                        </p>
                                        <div className="mt-2.5 pt-2.5 border-t border-foreground/5 flex items-center gap-2">
                                            <span className={`text-base font-bold bg-gradient-to-r ${step.gradient} bg-clip-text text-transparent`}>{step.stat}</span>
                                            <span className="text-[10px] text-foreground/40 font-medium">{step.statLabel}</span>
                                        </div>
                                    </motion.div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>

                {/* ── Desktop: Connected Timeline Cards ── */}
                <div className="hidden md:block">
                    <div className="relative">
                        {/* Connecting line */}
                        <div className="absolute top-[52px] left-0 right-0 h-[2px] bg-foreground/5 rounded-full" />
                        {/* Animated progress line */}
                        <motion.div
                            className="absolute top-[52px] left-0 h-[2px] bg-gradient-to-r from-primary to-primary/50 rounded-full"
                            initial={{ width: "0%" }}
                            animate={isInView ? { width: "100%" } : {}}
                            transition={{ duration: 2, ease: "easeOut", delay: 0.3 }}
                        />

                        <div className="grid grid-cols-4 gap-5">
                            {steps.map((step, index) => (
                                <motion.div
                                    key={step.number}
                                    initial={{ opacity: 0, y: 25 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.5, delay: 0.2 + index * 0.12 }}
                                    viewport={{ once: true }}
                                    className="relative"
                                >
                                    {/* Timeline node */}
                                    <div className="flex justify-center mb-5">
                                        <div className="relative">
                                            {/* Outer ring */}
                                            <div className={`w-12 h-12 rounded-full ${step.bg} flex items-center justify-center relative z-10 border-2 border-background`}>
                                                <span className="text-xl">{step.icon}</span>
                                            </div>
                                            {/* Step number below */}
                                            <span className={`absolute -bottom-5 left-1/2 -translate-x-1/2 text-[9px] font-mono font-bold uppercase tracking-widest bg-gradient-to-r ${step.gradient} bg-clip-text text-transparent`}>
                                                {step.number}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Card */}
                                    <div className="mt-6 rounded-xl border border-primary/5 bg-surface hover:border-primary/15 p-5 transition-all duration-300 hover:shadow-lg hover:shadow-primary/5 group">
                                        {/* Top accent */}
                                        <div className={`w-8 h-1 rounded-full bg-gradient-to-r ${step.gradient} mb-3 group-hover:w-12 transition-all duration-300`} />

                                        <h3 className="font-semibold text-sm text-foreground mb-1.5">{step.title}</h3>
                                        <p className="text-xs text-foreground/50 leading-relaxed">{step.description}</p>

                                        {/* Stat */}
                                        <div className="mt-4 pt-3 border-t border-foreground/5 flex items-center gap-2">
                                            <span className={`text-lg font-bold bg-gradient-to-r ${step.gradient} bg-clip-text text-transparent`}>{step.stat}</span>
                                            <span className="text-[10px] text-foreground/40 font-medium">{step.statLabel}</span>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* ── Bottom Promise Badge ── */}
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                    viewport={{ once: true }}
                    className="mt-8 flex justify-center"
                >
                    <div className="inline-flex items-center gap-3 bg-surface border border-primary/10 rounded-full px-5 py-2.5 shadow-sm">
                        <div className="flex items-center -space-x-1">
                            {["🛡️", "🔬", "🌿"].map((e, i) => (
                                <span key={i} className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-xs border-2 border-background">{e}</span>
                            ))}
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-foreground">Quality Guaranteed</p>
                            <p className="text-[10px] text-foreground/40">FSSAI Certified · Lab Tested · 100% Organic</p>
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
