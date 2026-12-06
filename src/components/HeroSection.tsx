import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Award, Box, ChevronDown, ExternalLink } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import customBackdrop from '../assets/custom-backdrop.jpg';

interface HeroSectionProps {
  onNavigate: (id: string) => void;
  onEnterCyberVerse: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onNavigate, onEnterCyberVerse }) => {
  const { profile, photo } = usePortfolio();

  return (
    <section
      id="hero"
      className="relative min-h-[100svh] w-full overflow-hidden flex items-end bg-[#241F21] text-[#F5EBDD]"
    >
      {/* Reference-Inspired Sculpted Horizon & Parallax Cyber Canvas */}
      <div
        data-hero-bg
        style={{
          background:
            'linear-gradient(180deg, #3A3133 0%, #2B2426 42%, #241F21 76%, #1B1719 100%)',
        }}
        className="absolute inset-0 pointer-events-none will-change-transform"
        aria-hidden="true"
      >
        <img
          src={customBackdrop}
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-center opacity-85"
        />

        <div
          className="absolute -top-24 right-[10%] h-[420px] w-[420px] rounded-full blur-[120px] opacity-20"
          style={{ backgroundColor: 'var(--color-gold)' }}
        />

        <div
          className="absolute bottom-[10%] left-1/2 -translate-x-1/2 w-[135%] h-[360px] rounded-[100%] blur-[75px] opacity-55"
          style={{
            background:
              'radial-gradient(ellipse at 50% 65%, rgba(198, 166, 107, 0.70), rgba(245, 235, 221, 0.22) 50%, transparent 76%)',
          }}
        />

        <svg
          viewBox="0 0 1440 900"
          className="w-full h-full object-cover opacity-50"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <pattern id="hero-grid" width="60" height="60" patternUnits="userSpaceOnUse">
              <path
                d="M 60 0 L 0 0 0 60"
                fill="none"
                stroke="rgba(216, 195, 165, 0.05)"
                strokeWidth="0.75"
              />
            </pattern>
          </defs>
          <rect width="1440" height="900" fill="url(#hero-grid)" />
          <g transform="translate(1020, 390)" fill="none">
            <circle r="330" stroke="#C6A66B" strokeOpacity="0.18" strokeDasharray="4 8" />
            <circle r="240" stroke="#D8C3A5" strokeOpacity="0.16" />
            <circle r="150" stroke="#C6A66B" strokeOpacity="0.30" />
            <circle r="65" stroke="#F5EBDD" strokeOpacity="0.35" />
          </g>
        </svg>

        <svg
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 right-0 w-full h-[220px] sm:h-[290px]"
        >
          <defs>
            <linearGradient id="heroHorizonRim" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#C6A66B" stopOpacity="0.15" />
              <stop offset="28%" stopColor="#F5EBDD" stopOpacity="0.90" />
              <stop offset="50%" stopColor="#C6A66B" stopOpacity="1" />
              <stop offset="72%" stopColor="#F5EBDD" stopOpacity="0.90" />
              <stop offset="100%" stopColor="#C6A66B" stopOpacity="0.15" />
            </linearGradient>
          </defs>
          <path
            d="M0,155 Q360,255 720,248 Q1080,255 1440,155 L1440,320 L0,320 Z"
            fill="#1B1719"
          />
          <path
            d="M0,155 Q360,255 720,248 Q1080,255 1440,155"
            fill="none"
            stroke="url(#heroHorizonRim)"
            strokeWidth="2.8"
          />
        </svg>

        <div className="absolute inset-0 bg-gradient-to-r from-[#241F21]/80 via-[#241F21]/35 to-transparent" />
      </div>

      {/* Main Content (GSAP Scroll Parallax Target) */}
      <div
        data-hero-foreground
        className="relative z-10 mx-auto w-full max-w-7xl px-6 sm:px-10 pb-8 sm:pb-12 pt-28"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          {/* Left: Editorial Typography & CTAs */}
          <div className="lg:col-span-6">
            <div data-hero-line className="flex flex-wrap items-center gap-3 mb-5">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: 'var(--color-gold)' }}
              />
              <p className="type-kicker text-[#D8C3A5]">{profile.positioning}</p>
            </div>

            <h1 className="type-display font-semibold text-[#FFFFFF]">
              <span data-hero-line className="block">
                ENGINEERING
              </span>
              <span data-hero-line className="block">
                BEYOND THE{' '}
                <span className="italic font-light" style={{ color: 'var(--color-gold)' }}>
                  ATTACK
                </span>
              </span>
              <span data-hero-line className="block">
                SURFACE.
              </span>
            </h1>

            <p data-hero-line className="type-subhead mt-6 max-w-2xl text-[#F5EBDD]/90">
              Exploring cybersecurity, engineering practical software and building technology that
              solves real problems.
            </p>

            <p data-hero-line className="mt-4 max-w-xl text-sm leading-relaxed text-[#D8C3A5]/80">
              {profile.intro}
            </p>

            {/* Three CTAs */}
            <div data-hero-line className="mt-8 flex flex-wrap items-center gap-3.5">
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onNavigate('operations')}
                className="group inline-flex items-center gap-3 rounded-full px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#241F21] cursor-pointer"
                style={{
                  backgroundColor: 'var(--color-gold)',
                  boxShadow: 'var(--shadow-gold)',
                }}
              >
                <span>Explore Operations</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={onEnterCyberVerse}
                className="inline-flex items-center gap-2.5 rounded-full border border-[#C6A66B] bg-[#241F21]/80 px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#F5EBDD] backdrop-blur-md transition-colors hover:bg-[#C6A66B] hover:text-[#241F21] cursor-pointer"
              >
                <Box className="h-3.5 w-3.5" />
                <span>Enter CyberVerse</span>
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onNavigate('certifications')}
                className="inline-flex items-center gap-2.5 rounded-full border border-[#D8C3A5]/35 bg-white/5 px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#F5EBDD] backdrop-blur-md transition-colors hover:border-[#C6A66B] cursor-pointer"
              >
                <Award className="h-3.5 w-3.5" style={{ color: 'var(--color-gold)' }} />
                <span>View Credentials</span>
              </motion.button>

              <motion.a
                href={profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center gap-2 rounded-full border border-[#D8C3A5]/25 px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#F5EBDD]/90 transition-colors hover:border-[#C6A66B] hover:text-white"
              >
                <span>View GitHub</span>
                <ExternalLink className="h-3.5 w-3.5" style={{ color: 'var(--color-beige)' }} />
              </motion.a>
            </div>
          </div>

          {/* Right: Editorial Portrait Frame + Compact Luxury Dossier Box */}
          <div className="lg:col-span-6 flex flex-col items-center gap-4">
            <div
              data-hero-portrait
              className={`group relative w-full max-w-[300px] sm:max-w-[340px] lg:max-w-[400px] mx-auto overflow-hidden rounded-[22px] border-2 bg-[#241F21] shadow-2xl transition-all duration-500 ${
                photo.aspect === '1:1'
                  ? 'aspect-square'
                  : photo.aspect === '3:4'
                  ? 'aspect-[3/4]'
                  : 'aspect-[4/5]'
              }`}
              style={{
                borderColor: 'var(--color-gold)',
                boxShadow: 'var(--shadow-gold)',
              }}
            >
              <img
                src={photo.src}
                alt={profile.name}
                className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03] ${
                  photo.position === 'top'
                    ? 'object-top'
                    : photo.position === 'bottom'
                    ? 'object-bottom'
                    : 'object-center'
                }`}
              />
              <span
                className="absolute bottom-3 right-3 h-3 w-3 rounded-full border-2 border-[#241F21]"
                style={{ backgroundColor: 'var(--color-gold)' }}
                title="Verified Portrait"
              />
            </div>

            {/* Compact Editorial Luxury Dossier Box */}
            <div
              data-hero-card
              className="w-full max-w-[540px] mx-auto rounded-[20px] border border-[#D8C3A5]/25 bg-[#1B1719]/82 px-5 py-4 backdrop-blur-2xl shadow-2xl"
              style={{
                boxShadow:
                  'inset 0 1px 0 rgba(255, 255, 255, 0.14), inset 0 -1px 0 rgba(198, 166, 107, 0.18), var(--shadow-luxury)',
              }}
            >
              <div className="flex items-center justify-between border-b border-[#D8C3A5]/15 pb-2.5 mb-2.5">
                <span className="type-micro" style={{ color: 'var(--color-gold)' }}>
                  PORTFOLIO DOSSIER // 2026–2030
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('operations')}
                  className="inline-flex items-center gap-1 type-micro text-[#F5EBDD]/80 hover:text-white cursor-pointer"
                >
                  <span>View Builds</span>
                  <ArrowUpRight className="h-3.5 w-3.5" style={{ color: 'var(--color-gold)' }} />
                </button>
              </div>

              <div className="font-serif-editorial text-xl sm:text-2xl font-medium text-[#FFFFFF] mb-2.5">
                {profile.name}
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex items-baseline justify-between gap-4 border-b border-[#D8C3A5]/12 pb-2">
                  <span className="type-micro text-[#D8C3A5]/65">Institute</span>
                  <span className="text-right text-[#F5EBDD]/90">
                    Karunya Institute of Technology and Sciences
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-b border-[#D8C3A5]/12 pb-2">
                  <span className="type-micro text-[#D8C3A5]/65">Focus</span>
                  <span className="text-right text-[#F5EBDD]/90">
                    Security Systems · Software · Local AI
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <span className="type-micro text-[#D8C3A5]/65">Featured</span>
                  <span className="text-right" style={{ color: 'var(--color-gold)' }}>
                    AttackTrace — Threat Reconstruction
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Telemetry Strip + Scroll Cue */}
        <div className="mt-10 flex items-center justify-between border-t border-[#D8C3A5]/15 pt-5">
          <span className="type-micro text-[#D8C3A5]/70">{profile.education}</span>
          <button
            type="button"
            onClick={() => onNavigate('about')}
            aria-label="Scroll to About"
            className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#F5EBDD]/85 hover:text-white cursor-pointer"
          >
            <span>Scroll</span>
            <motion.span
              animate={{ y: [0, 5, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            >
              <ChevronDown className="h-4 w-4" style={{ color: 'var(--color-gold)' }} />
            </motion.span>
          </button>
        </div>
      </div>
    </section>
  );
};
