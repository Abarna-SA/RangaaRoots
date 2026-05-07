"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { buildWhatsAppUrl, type ProductWithRelations, type ProductVariant } from "@rangaa/shared";
import { useSiteConfig } from "@/components/providers/SiteConfigProvider";

export default function ProductDetailClient({ product }: { product: ProductWithRelations }) {
    const t = useTranslations("productDetail");
    const { whatsapp } = useSiteConfig();
    const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(product.variants?.[0] || null);
    const [quantity, setQuantity] = useState(1);

    const relatedProducts: ProductWithRelations[] = []; // Omitted for now unless returned from an API
    const category = product.category;
    
    const discount = selectedVariant && selectedVariant.original_price
        ? Math.round(((selectedVariant.original_price - selectedVariant.price) / selectedVariant.original_price) * 100)
        : 0;

    const totalPrice = (selectedVariant?.price || 0) * quantity;
    const stock = selectedVariant?.stock_qty || 0;
    const inStock = stock > 0;
    const image = product.thumbnail_url || "/images/placeholder.png";

    const whatsappUrl = buildWhatsAppUrl(
        whatsapp.phone_number,
        whatsapp.order_message_template ||
            "Hi, I want to order {product} - {variant} from Rangaa Roots",
        {
            product: product.name,
            variant: selectedVariant?.label || "N/A",
            quantity: String(quantity),
            price: String(selectedVariant?.price ?? 0),
            total: String(totalPrice),
            url: typeof window !== "undefined" ? window.location.href : "",
        }
    );

    return (
        <div className="min-h-screen bg-background pt-20 md:pt-24 pb-12">
            {/* Breadcrumb */}
            <div className="container-custom py-3">
                <div className="flex items-center gap-2 text-xs text-foreground/50">
                    <Link href="/" className="hover:text-primary transition-colors">Home</Link>
                    <span>/</span>
                    <Link href="/shop" className="hover:text-primary transition-colors">{t("shop")}</Link>
                    <span>/</span>
                    {category && (
                        <>
                            <Link href={`/shop?category=${product.category_id}`} className="hover:text-primary transition-colors">
                                {category.name}
                            </Link>
                            <span>/</span>
                        </>
                    )}
                    <span className="text-foreground truncate max-w-[150px]">{product.name}</span>
                </div>
            </div>

            {/* Product Detail */}
            <div className="container-custom">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10">
                    {/* ── Left: Product Image ── */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <div className="relative aspect-square rounded-2xl overflow-hidden bg-grass-light dark:bg-surface border border-primary/10">
                            <Image
                                src={image}
                                alt={product.name}
                                fill
                                className="object-cover"
                                sizes="(max-width: 768px) 100vw, 50vw"
                                priority
                            />
                            {product.badge && (
                                <span className={`absolute top-4 left-4 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full ${product.badge === "bestseller" ? "bg-primary text-white"
                                    : product.badge === "new" ? "bg-amber-500 text-white"
                                        : "bg-green-600 text-white"
                                    }`}>
                                    {product.badge}
                                </span>
                            )}
                            {(!inStock && selectedVariant) && (
                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                                    <span className="text-sm font-semibold text-white bg-black/60 px-4 py-2 rounded-full">{t("outOfStock")}</span>
                                </div>
                            )}
                        </div>
                    </motion.div>

                    {/* ── Right: Product Info ── */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                        className="space-y-4"
                    >
                        {/* Badge + Rating */}
                        <div className="flex items-center justify-between">
                            {product.badge && (
                                <span className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${product.badge === "bestseller" ? "bg-primary/10 text-primary"
                                    : product.badge === "new" ? "bg-amber-500/10 text-amber-600"
                                        : "bg-green-600/10 text-green-600"
                                    }`}>
                                    {product.badge}
                                </span>
                            )}
                            <div className="flex items-center gap-1.5">
                                <div className="flex">
                                    {[...Array(5)].map((_, i) => (
                                        <svg key={i} className={`w-4 h-4 ${i < Math.floor(product.rating || 0) ? "text-amber-400" : "text-foreground/15"}`} fill="currentColor" viewBox="0 0 20 20">
                                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                        </svg>
                                    ))}
                                </div>
                                <span className="text-xs text-foreground/50">{product.rating} ({product.review_count || 0} {t("reviews")})</span>
                            </div>
                        </div>

                        {/* Name + Category */}
                        <div>
                            <h1 className="font-heading text-2xl md:text-3xl text-foreground">{product.name}</h1>
                            {category && (
                                <Link href={`/shop?category=${product.category_id}`} className="text-sm text-primary hover:underline mt-1 inline-flex items-center gap-1">
                                    {category.icon && <span>{category.icon}</span>} {category.name}
                                </Link>
                            )}
                        </div>

                        {/* Price */}
                        {selectedVariant && (
                            <div className="flex items-center gap-3">
                                <span className="text-3xl font-bold text-foreground">₹{selectedVariant.price}</span>
                                {selectedVariant.original_price && (
                                    <>
                                        <span className="text-lg text-foreground/40 line-through">₹{selectedVariant.original_price}</span>
                                        <span className="text-sm font-semibold text-green-600 bg-green-600/10 px-2 py-0.5 rounded-full">-{discount}% OFF</span>
                                    </>
                                )}
                            </div>
                        )}

                        {/* Description */}
                        <p className="text-sm text-foreground/60 leading-relaxed">{product.description}</p>

                        {/* ── Variant Selector ── */}
                        <div>
                            <h3 className="text-xs font-semibold text-foreground/50 uppercase tracking-wider mb-2">{t("selectSize")}</h3>
                            <div className="flex flex-wrap gap-2">
                                {product.variants?.map((variant) => {
                                    const vStock = variant.stock_qty || 0;
                                    const vInStock = vStock > 0;
                                    return (
                                        <button
                                            key={variant.label}
                                            onClick={() => { setSelectedVariant(variant); setQuantity(1); }}
                                            disabled={!vInStock}
                                            className={`px-4 py-2.5 rounded-xl border text-sm transition-all ${selectedVariant?.label === variant.label
                                                ? "border-primary bg-primary/10 text-primary font-semibold ring-2 ring-primary/20"
                                                : vInStock
                                                    ? "border-primary/15 bg-surface text-foreground/70 hover:border-primary/40"
                                                    : "border-foreground/10 bg-surface text-foreground/30 cursor-not-allowed line-through"
                                                }`}
                                        >
                                            <span className="block font-medium">{variant.label}</span>
                                            <span className="block text-xs mt-0.5 opacity-70">₹{variant.price}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* ── Quantity Selector ── */}
                        <div>
                            <h3 className="text-xs font-semibold text-foreground/50 uppercase tracking-wider mb-2">{t("quantity")}</h3>
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                    disabled={!inStock}
                                    className="w-10 h-10 rounded-xl bg-surface border border-primary/15 flex items-center justify-center text-foreground/60 hover:bg-grass-light hover:text-primary transition-colors disabled:opacity-50"
                                >
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                                    </svg>
                                </button>
                                <span className="w-12 text-center text-lg font-semibold text-foreground">{quantity}</span>
                                <button
                                    onClick={() => setQuantity(Math.min(stock, 10, quantity + 1))}
                                    disabled={!inStock || quantity >= Math.min(stock, 10)}
                                    className="w-10 h-10 rounded-xl bg-surface border border-primary/15 flex items-center justify-center text-foreground/60 hover:bg-grass-light hover:text-primary transition-colors disabled:opacity-50"
                                >
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                    </svg>
                                </button>
                                {quantity > 1 && selectedVariant && (
                                    <span className="text-sm text-foreground/50">
                                        = ₹{totalPrice}
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* ── Features ── */}
                        {product.features && product.features.length > 0 && (
                            <div>
                                <h3 className="text-xs font-semibold text-foreground/50 uppercase tracking-wider mb-2">{t("highlights")}</h3>
                                <div className="grid grid-cols-2 gap-1.5">
                                    {product.features.map((feature) => (
                                        <div key={feature} className="flex items-center gap-2 text-sm text-foreground/70">
                                            <svg className="w-4 h-4 text-primary flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                            </svg>
                                            {feature}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* ── WhatsApp CTA ── */}
                        <div className="pt-2">
                            <a
                                href={whatsappUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full flex items-center justify-center gap-2.5 bg-[#25D366] hover:bg-[#1fb855] text-white font-semibold py-3.5 px-6 rounded-full transition-all duration-200 active:scale-[0.98] shadow-lg shadow-[#25D366]/20"
                            >
                                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                            </svg>
                            {t("orderWhatsApp")}
                        </a>
                    </div>
                </motion.div>
            </div>

            {/* ── Related Products ── */}
            {relatedProducts.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    viewport={{ once: true }}
                    className="mt-12"
                >
                    <h2 className="font-heading text-xl text-foreground mb-5">{t("relatedProducts")}</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                        {relatedProducts.map((rp) => (
                            <RelatedProductCard key={rp.id} product={rp} />
                        ))}
                    </div>
                </motion.div>
            )}
        </div>
    </div>
    );
}

function RelatedProductCard({ product }: { product: ProductWithRelations }) {
    const variants = product.variants || [];
    const prices = variants.map(v => v.price);
    const minPrice = prices.length > 0 ? Math.min(...prices) : 0;
    const maxPrice = prices.length > 0 ? Math.max(...prices) : 0;
    const image = product.thumbnail_url || "/images/placeholder.png";

    return (
        <Link href={`/shop/${product.slug || product.id}`} className="product-card glass-card overflow-hidden group block">
            <div className="relative aspect-square overflow-hidden bg-grass-light dark:bg-surface">
                <Image
                    src={image}
                    alt={product.name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                    sizes="(max-width: 640px) 45vw, 22vw"
                />
                {product.badge && (
                    <span className={`absolute top-1.5 left-1.5 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full ${product.badge === "bestseller" ? "bg-primary text-white"
                        : product.badge === "new" ? "bg-amber-500 text-white"
                            : "bg-green-600 text-white"
                        }`}>
                        {product.badge === "bestseller" ? "Best" : product.badge === "new" ? "New" : "Organic"}
                    </span>
                )}
            </div>
            <div className="p-2.5">
                <h3 className="font-semibold text-xs md:text-sm text-foreground leading-snug line-clamp-2">{product.name}</h3>
                <div className="flex items-center gap-0.5 mt-1">
                    {[...Array(5)].map((_, i) => (
                        <svg key={i} className={`w-2.5 h-2.5 ${i < Math.floor(product.rating || 0) ? "text-amber-400" : "text-foreground/15"}`} fill="currentColor" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                    ))}
                </div>
                <div className="mt-1.5">
                    {minPrice === maxPrice ? (
                        <span className="text-sm font-bold text-foreground">₹{minPrice}</span>
                    ) : (
                        <span className="text-sm font-bold text-foreground">₹{minPrice} - ₹{maxPrice}</span>
                    )}
                </div>
            </div>
        </Link>
    );
}
