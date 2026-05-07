"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { ProductWithRelations } from "@rangaa/shared";

interface ProductCardProps {
    product: ProductWithRelations;
    index?: number;
    compact?: boolean;
}

export default function ProductCard({ product, index = 0, compact = false }: ProductCardProps) {
    const t = useTranslations("featured");
    
    const variants = product.variants || [];
    const prices = variants.map(v => v.price);
    const minPrice = prices.length > 0 ? Math.min(...prices) : 0;
    const maxPrice = prices.length > 0 ? Math.max(...prices) : 0;

    const weight = variants.length > 0 ? variants[0].label : "";
    const image = product.thumbnail_url || "/images/placeholder.png";
    const rating = product.rating || 0;
    const reviews = product.review_count || 0;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.06 }}
            viewport={{ once: true }}
            whileHover={{ y: -4 }}
        >
            <Link
                href={`/shop/${product.slug || product.id}`}
                className={`product-card glass-card overflow-hidden group block ${compact ? "min-w-[160px] max-w-[200px]" : ""}`}
            >
                {/* Product Image */}
                <div className="relative aspect-square overflow-hidden bg-grass-light dark:bg-surface">
                    <Image
                        src={image}
                        alt={product.name}
                        fill
                        className="object-cover object-center transition-transform duration-500 group-hover:scale-110"
                        sizes={compact ? "200px" : "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"}
                    />
                    {/* Badge */}
                    {product.badge && (
                        <div className="absolute top-2 left-2">
                            <span className={`
                                text-[10px] md:text-xs font-bold uppercase tracking-wider px-2 py-1 rounded-full
                                ${product.badge === "bestseller"
                                    ? "bg-primary text-white"
                                    : product.badge === "new"
                                        ? "bg-amber-500 text-white"
                                        : "bg-green-600 text-white"
                                }
                            `}>
                                {product.badge === "bestseller" ? t("bestseller") : product.badge === "new" ? "New" : "Organic ✓"}
                            </span>
                        </div>
                    )}
                </div>

                {/* Content */}
                <div className="p-3 md:p-4">
                    {/* Name & Weight */}
                    <h3 className="font-semibold text-sm md:text-base text-foreground leading-snug line-clamp-2">
                        {product.name}
                    </h3>
                    <p className="text-xs text-foreground/50 mt-0.5">{weight}</p>

                    {/* Rating */}
                    <div className="flex items-center gap-1 mt-1.5">
                        <div className="flex items-center">
                            {[...Array(5)].map((_, i) => (
                                <svg
                                    key={i}
                                    className={`w-3 h-3 ${i < Math.floor(rating) ? "text-amber-400" : "text-foreground/20"}`}
                                    fill="currentColor"
                                    viewBox="0 0 20 20"
                                >
                                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                            ))}
                        </div>
                        <span className="text-[10px] text-foreground/40">({reviews})</span>
                    </div>

                    {/* Price Range */}
                    <div className="mt-2">
                        {minPrice === maxPrice ? (
                            <span className="text-lg font-bold text-foreground">₹{minPrice}</span>
                        ) : (
                            <span className="text-lg font-bold text-foreground">₹{minPrice} - ₹{maxPrice}</span>
                        )}
                    </div>
                </div>
            </Link>
        </motion.div>
    );
}
