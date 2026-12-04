import React from 'react';
import { usePortfolio } from '../context/PortfolioContext';

export const AboutSection: React.FC = () => {
  const { profile } = usePortfolio();

  return (
    <section
      id="about"
      className="relative py-24 sm:py-32 px-6 sm:px-10"
    >
      <div
        data-scroll-divider
        className="mx-auto max-w-7xl h-px mb-16 sm:mb-20"
        style={{ backgroundColor: 'var(--hairline)' }}
      />

      <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left: Masked Heading Reveal */}
        <div className="lg:col-span-6">
          <p className="type-kicker mb-4" style={{ color: 'var(--color-gold)' }}>
            EDITORIAL LUXURY // ABOUT
          </p>
          <h2 data-scroll-mask className="type-headline font-medium leading-tight">
            Building practical software with a{' '}
            <span className="italic font-light" style={{ color: 'var(--color-gold)' }}>
              security-first
            </span>{' '}
            mindset.
          </h2>
        </div>

        {/* Right: Progressive Staggered Bio & Education */}
        <div data-scroll-group className="lg:col-span-6 space-y-6">
          <p data-scroll-item className="font-serif-editorial text-2xl sm:text-3xl leading-snug font-normal">
            {profile.intro}
          </p>

          <div
            data-scroll-item
            className="grid grid-cols-1 sm:grid-cols-2 gap-6 border-t pt-6"
            style={{ borderColor: 'var(--hairline)' }}
          >
            <div>
              <span className="type-micro block mb-1.5" style={{ color: 'var(--color-gold)' }}>
                Academic Track
              </span>
              <p className="text-sm font-medium">B.Tech Cyber Security</p>
              <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                Karunya Institute of Technology and Sciences · 2026–2030
              </p>
            </div>
            <div>
              <span className="type-micro block mb-1.5" style={{ color: 'var(--color-gold)' }}>
                Core Focus
              </span>
              <p className="text-sm font-medium">Systems, Security &amp; Local AI</p>
              <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                Log reconstruction, AES encryption tooling, full-stack web apps, and offline LLMs.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
