import { getCategories, getProducts } from "@/lib/api";
import ShopClient from "./ShopClient";

export default async function ShopPage() {
    const [{ products }, categories] = await Promise.all([
        getProducts({ limit: 1000 }), // fetch a large limit to allow client-side filtering 
        getCategories()
    ]);

    return <ShopClient initialProducts={products} categories={categories} />;
}
