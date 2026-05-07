"use client";

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { NextIntlClientProvider } from "next-intl";
import en from "../../../messages/en.json";
import ta from "../../../messages/ta.json";

type Locale = "en" | "ta";

const allMessages = { en, ta };

interface LanguageContextType {
    locale: Locale;
    setLocale: (locale: Locale) => void;
    isLoading: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
    const [locale, setLocaleState] = useState<Locale>("en");
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Read locale from cookie on mount
        const cookieLocale = document.cookie
            .split("; ")
            .find((row) => row.startsWith("locale="))
            ?.split("=")[1] as Locale | undefined;

        if (cookieLocale && (cookieLocale === "en" || cookieLocale === "ta")) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setLocaleState(cookieLocale);
        }
        setIsLoading(false);
    }, []);

    const setLocale = useCallback((newLocale: Locale) => {
        setLocaleState(newLocale);
        // Set cookie with 1-year expiry
        document.cookie = `locale=${newLocale};path=/;max-age=31536000`;
        // No reload needed — messages update reactively via NextIntlClientProvider
    }, []);

    return (
        <LanguageContext.Provider value={{ locale, setLocale, isLoading }}>
            <NextIntlClientProvider locale={locale} messages={allMessages[locale]} timeZone="Asia/Kolkata">
                {children}
            </NextIntlClientProvider>
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    const context = useContext(LanguageContext);
    if (context === undefined) {
        throw new Error("useLanguage must be used within a LanguageProvider");
    }
    return context;
}
