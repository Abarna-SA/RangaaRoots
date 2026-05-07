'use client';

import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-6 text-center">
      {/* Animated leaf illustration */}
      <div
        className="relative mb-8"
        style={{ opacity: 1, transform: 'translateY(0)', transition: 'all 0.6s ease' }}
      >
        <div className="w-32 h-32 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
          <span className="text-6xl" role="img" aria-label="Leaf">🌿</span>
        </div>
        {/* Orbiting dots */}
        <div className="absolute inset-0 animate-spin-slow" style={{ animationDuration: '8s' }}>
          <div className="absolute -top-2 left-1/2 w-3 h-3 rounded-full bg-primary/30" />
          <div className="absolute bottom-0 left-0 w-2 h-2 rounded-full bg-amber-400/40" />
        </div>
      </div>

      <p
        className="text-sm font-semibold tracking-widest text-primary uppercase mb-3"
        style={{ opacity: 1, transition: 'opacity 0.6s ease 0.1s' }}
      >
        404 — Page Not Found
      </p>

      <h1
        className="text-3xl md:text-5xl font-bold text-text-primary mb-4"
        style={{ fontFamily: 'var(--font-playfair)', opacity: 1, transition: 'opacity 0.6s ease 0.15s' }}
      >
        Lost in the Fields?
      </h1>

      <p
        className="text-base md:text-lg text-text-secondary max-w-md mb-10 leading-relaxed"
        style={{ opacity: 1, transition: 'opacity 0.6s ease 0.2s' }}
      >
        This page has wandered off into the paddy fields. Let&apos;s get you back to something good.
      </p>

      <div
        className="flex flex-col sm:flex-row gap-4"
        style={{ opacity: 1, transition: 'opacity 0.6s ease 0.25s' }}
      >
        <Link
          href="/"
          className="inline-flex items-center justify-center gap-2 px-8 py-3 rounded-full bg-primary text-white font-semibold text-sm hover:bg-primary/90 transition-all hover:scale-105 shadow-lg shadow-primary/20"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
          Back to Home
        </Link>
        <Link
          href="/#products"
          className="inline-flex items-center justify-center gap-2 px-8 py-3 rounded-full border border-border text-text-primary font-semibold text-sm hover:bg-surface-hover transition-all"
        >
          Browse Products
        </Link>
      </div>

      {/* Helpful quick links */}
      <div
        className="mt-16 flex flex-wrap justify-center gap-x-8 gap-y-3 text-sm text-text-muted"
        style={{ opacity: 1, transition: 'opacity 0.6s ease 0.3s' }}
      >
        <span className="text-text-muted/50">Quick links:</span>
        {[
          { label: 'Our Story', href: '/#story' },
          { label: 'Quality Promise', href: '/#quality' },
          { label: 'Testimonials', href: '/#testimonials' },
          { label: 'Contact', href: '/#contact' },
        ].map(link => (
          <Link key={link.href} href={link.href} className="hover:text-primary transition-colors">
            {link.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
