import { NextRequest, NextResponse } from 'next/server';

/**
 * Admin App — Route Protection Middleware
 *
 * Protects all dashboard routes at the Next.js edge level.
 * Uses a lightweight `rangaa_session` cookie flag set on login.
 *
 * NOTE: This is a P0 stopgap. Phase 2 migrates the full auth flow
 * to HttpOnly cookies with refresh token rotation (see PART_3_SECURITY_HARDENING.md §3.1).
 * At that point, this middleware will check the `access_token` HttpOnly cookie directly.
 */
export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // These paths are always public — never redirect
    const isPublicPath =
        pathname.startsWith('/login') ||
        pathname.startsWith('/_next') ||
        pathname.startsWith('/favicon') ||
        pathname.startsWith('/api');

    if (isPublicPath) {
        return NextResponse.next();
    }

    // Check for session flag cookie set by AuthProvider on login
    const sessionFlag = request.cookies.get('rangaa_session')?.value;

    if (!sessionFlag) {
        // Not authenticated — redirect to login preserving the intended destination
        const loginUrl = new URL('/login', request.url);
        loginUrl.searchParams.set('redirect', pathname);
        return NextResponse.redirect(loginUrl);
    }

    // Authenticated — allow through
    return NextResponse.next();
}

export const config = {
    // Match all routes except static assets and Next.js internals
    matcher: [
        '/((?!_next/static|_next/image|favicon\\.ico|public/).*)',
    ],
};
