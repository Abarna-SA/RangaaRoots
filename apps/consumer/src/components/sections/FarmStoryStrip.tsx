"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useLanguage } from "@/components/providers/LanguageProvider";

interface ProcessStepData {
    id: string;
    step_number: string;
    title: string;
    description: string;
    image_url: string | null;
    image_alt: string;
    accent_color: string;
}

interface FarmStoryStripProps {
    steps?: ProcessStepData[];
}

const fallbackImages = [
    "/images/farmaer+ox-ploughing.png",
    "/images/clam-cow.png",
    "/images/close-up-crops.png",
    "/images/jallikattu-bull-cow.png",
];

const fallbackAlt = [
    "Farmer ploughing land with oxen in Tamil Nadu",
    "Native Indian cow in green farmland",
    "Close-up of healthy paddy crops with morning dew",
    "Powerful Jallikattu bull representing Tamil heritage",
];

const accentBars = [
    "from-emerald-500 to-green-700",
    "from-amber-500 to-orange-700",
    "from-lime-500 to-emerald-700",
    "from-red-500 to-amber-700",
];

export default function FarmStoryStrip({ steps }: FarmStoryStripProps) {
    const t = useTranslations("farmStory");
    const { locale } = useLanguage();
    const isTamil = locale === "ta";

    const storySteps = [0, 1, 2, 3].map((index) => {
        const dbStep = steps?.[index];
        const stepNumber = dbStep?.step_number || `0${index + 1}`;

        return {
            image: dbStep?.image_url || fallbackImages[index],
            alt: dbStep?.image_alt || fallbackAlt[index],
            title: isTamil ? t(`step${index + 1}.title`) : dbStep?.title || t(`step${index + 1}.title`),
            text: isTamil ? t(`step${index + 1}.text`) : dbStep?.description || t(`step${index + 1}.text`),
            step: stepNumber,
            accent: dbStep?.accent_color || accentBars[index],
        };
    });

    return (
        <section id="story" className="relative overflow-hidden bg-background py-12 md:py-16">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_12%,rgba(76,175,80,0.12),transparent_30%),radial-gradient(circle_at_82%_4%,rgba(201,162,39,0.12),transparent_26%)]" />

            <div className="container-custom relative">
                <div className="mb-8 grid gap-5 md:mb-10 md:grid-cols-[minmax(0,1fr)_360px] md:items-end">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        viewport={{ once: true }}
                    >
                        <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/10 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.22em] text-primary">
                            <span>🌿</span>
                            {t("label")}
                        </span>
                        <h2 className={`mt-5 max-w-4xl font-bold tracking-normal text-foreground ${
                            isTamil
                                ? "font-body text-3xl leading-tight md:text-5xl"
                                : "font-heading text-4xl leading-tight md:text-6xl"
                        }`}>
                            {t("title")}{" "}
                            <span className="text-gradient">{t("titleHighlight")}</span>
                        </h2>
                    </motion.div>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.08 }}
                        viewport={{ once: true }}
                        className="text-sm leading-6 text-foreground/60 md:text-base"
                    >
                        Four quiet checkpoints from living soil to everyday food, shown as an inspectable journey instead of a heavy full-screen scroll.
                    </motion.p>
                </div>

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    {storySteps.map((step, index) => (
                        <StoryCard key={step.step} step={step} index={index} isTamil={isTamil} />
                    ))}
                </div>
            </div>
        </section>
    );
}

function StoryCard({
    step,
    index,
    isTamil,
}: {
    step: { image: string; alt: string; title: string; text: string; step: string; accent: string };
    index: number;
    isTamil: boolean;
}) {
    return (
        <motion.article
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: index * 0.06 }}
            viewport={{ once: true, margin: "-80px" }}
            className="group overflow-hidden rounded-[2rem] border border-primary/15 bg-surface shadow-[0_24px_70px_rgba(15,42,29,0.1)]"
        >
            <div className="relative h-56 overflow-hidden bg-grass-light sm:h-64 md:h-60 xl:h-52">
                <Image
                    src={step.image}
                    alt={step.alt}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    sizes="(min-width: 1280px) 25vw, (min-width: 768px) 50vw, 100vw"
                    priority={index === 0}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/58 via-black/10 to-transparent" />
                <div className="absolute left-4 top-4 rounded-full border border-white/20 bg-black/22 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-white backdrop-blur-xl">
                    Step {step.step}
                </div>
                <div className="absolute bottom-4 right-4 font-heading text-7xl font-bold leading-none text-white/12">
                    {step.step}
                </div>
            </div>

            <div className="p-5 md:p-6">
                <div className={`mb-4 h-1 w-16 rounded-full bg-gradient-to-r ${step.accent}`} />
                <h3 className={`${isTamil ? "font-body leading-snug" : "font-heading leading-tight"} text-2xl font-bold text-foreground md:text-3xl`}>
                    {step.title}
                </h3>
                <p className="mt-3 text-sm leading-6 text-foreground/60">
                    {step.text}
                </p>
            </div>
        </motion.article>
    );
}
