import { getRequestConfig } from 'next-intl/server';

// Static imports for Turbopack compatibility
import en from '../../messages/en.json';
import ta from '../../messages/ta.json';

const messages = { en, ta };

export default getRequestConfig(async () => {
    // For static export, default to 'en'. 
    // Language switching is handled client-side via LanguageProvider.
    let locale: 'en' | 'ta' = 'en';

    // Only use cookies in non-static (server) environments
    if (typeof process !== 'undefined' && process.env.NODE_ENV !== 'production') {
        try {
            const { cookies } = await import('next/headers');
            const cookieStore = await cookies();
            locale = (cookieStore.get('locale')?.value || 'en') as 'en' | 'ta';
        } catch {
            // Static export — cookies not available
        }
    }

    return {
        locale,
        timeZone: 'Asia/Kolkata',
        messages: messages[locale]
    };
});
