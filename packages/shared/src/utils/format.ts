// ═══════════════════════════════════════════════════
// Shared Utility Functions
// ═══════════════════════════════════════════════════

/**
 * Generate a URL-safe slug from a string.
 * "Organic Ponni Rice" → "organic-ponni-rice"
 */
export function generateSlug(name: string): string {
    return name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');
}

/**
 * Format a price in Indian Rupees.
 * 1500 → "₹1,500"
 */
export function formatPrice(price: number): string {
    return `₹${price.toLocaleString('en-IN')}`;
}

/**
 * Format a date string to a short readable format.
 * "2026-02-28T12:00:00Z" → "28 Feb 2026"
 */
export function formatDate(dateStr: string): string {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
}

/**
 * Format a date string to relative time.
 * "2 hours ago", "3 days ago", etc.
 */
export function formatRelativeDate(dateStr: string): string {
    const now = Date.now();
    const then = new Date(dateStr).getTime();
    const diff = now - then;
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'just now';
}

/**
 * Build a WhatsApp deep link URL.
 */
export function buildWhatsAppUrl(
    phone: string,
    template: string,
    vars: Record<string, string> = {}
): string {
    let message = template;
    for (const [key, value] of Object.entries(vars)) {
        message = message.replaceAll(`{${key}}`, value);
    }
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

/**
 * Truncate a string to a max length with ellipsis.
 */
export function truncate(str: string, maxLength: number): string {
    if (str.length <= maxLength) return str;
    return str.slice(0, maxLength - 1) + '…';
}
