import { notFound } from "next/navigation";
import { getProductByIdOrSlug } from "@/lib/api";
import ProductDetailClient from "./ProductDetailClient";

export default async function ProductDetailPage({ params }: { params: Promise<{ productId: string }> }) {
    const { productId } = await params;
    const product = await getProductByIdOrSlug(productId);

    if (!product) {
        notFound();
    }

    return <ProductDetailClient product={product} />;
}

