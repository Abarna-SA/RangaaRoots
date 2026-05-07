const DEFAULT_API_URL = 'http://localhost:8787';

export function getApiUrl(): string {
    const configured = process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_URL;

    if (typeof window === 'undefined') return configured;

    const pageHost = window.location.hostname;
    const isLanPage = pageHost !== 'localhost' && pageHost !== '127.0.0.1';

    try {
        const url = new URL(configured);
        const pointsToLocalhost = url.hostname === 'localhost' || url.hostname === '127.0.0.1';

        if (isLanPage && pointsToLocalhost) {
            url.hostname = pageHost;
            return url.toString().replace(/\/$/, '');
        }
    } catch {
        return configured;
    }

    return configured.replace(/\/$/, '');
}
