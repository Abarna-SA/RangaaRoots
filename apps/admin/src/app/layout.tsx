import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/providers/AuthProvider";
import { AdminBrandProvider } from "@/providers/AdminBrandProvider";
import { Toaster } from "react-hot-toast";
import { getApiUrl } from "@/lib/api-url";

const inter = Inter({
    variable: "--font-inter",
    subsets: ["latin"],
    display: "swap",
});

async function getAdminBrandMetadata(): Promise<{ brandName: string; logoUrl: string }> {
    try {
        const res = await fetch(`${getApiUrl()}/api/v1/config/brand`, { next: { revalidate: 300 } });
        const json = await res.json();
        if (json.success && json.data) {
            return {
                brandName: json.data.brand_name || "Rangaa Roots",
                logoUrl: json.data.logo_url || "/App_Logo/app_icon.png",
            };
        }
    } catch {
        // Keep static defaults if the local API is not available during build.
    }

    return { brandName: "Rangaa Roots", logoUrl: "/App_Logo/app_icon.png" };
}

export async function generateMetadata(): Promise<Metadata> {
    const brand = await getAdminBrandMetadata();

    return {
        title: `${brand.brandName} — Admin Panel`,
        description: `Admin dashboard to manage ${brand.brandName} consumer app, products, orders, and configurations.`,
        robots: "noindex, nofollow",
        icons: {
            icon: brand.logoUrl,
            apple: brand.logoUrl,
        },
    };
}

export default function AdminRootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body className={`${inter.variable} antialiased`}>
                <AdminBrandProvider>
                    <AuthProvider>
                        {children}
                        <Toaster
                            position="top-right"
                            toastOptions={{
                                style: {
                                    background: 'var(--background-secondary)',
                                    color: 'var(--text-primary)',
                                    border: '1px solid var(--border)',
                                    borderRadius: '0.5rem',
                                    fontSize: '0.875rem',
                                },
                                success: { iconTheme: { primary: '#22C55E', secondary: '#fff' } },
                                error: { iconTheme: { primary: '#EF4444', secondary: '#fff' } },
                            }}
                        />
                    </AuthProvider>
                </AdminBrandProvider>
            </body>
        </html>
    );
}
