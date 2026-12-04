import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll } from 'framer-motion';
import { ArrowUpRight, LayoutDashboard, Menu, Moon, Search, Shield, Sun, X } from 'lucide-react';
import {
  COMMAND_PALETTE_LINKS,
  MARQUEE_ITEMS,
  NAV_LINKS,
} from '../data/cyberData';
import { usePortfolio } from '../context/PortfolioContext';

interface NavbarAndOverlaysProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  activeSection: string;
  onNavigate: (id: string) => void;
  onSelectProject: (id: string) => void;
  onSelectSkill: (id: string) => void;
  onOpenDashboard: () => void;
}

interface SearchResultItem {
  id: string;
  kind: 'SECTION' | 'PROJECT' | 'CREDENTIAL' | 'SKILL' | 'ACTION';
  kicker: string;
  title: string;
  meta: string;
  targetSection: string;
}

export const NavbarAndOverlays: React.FC<NavbarAndOverlaysProps> = ({
  theme,
  onToggleTheme,
  activeSection,
  onNavigate,
  onSelectProject,
  onSelectSkill,
  onOpenDashboard,
}) => {
  const { profile, projects, credentials, skills } = usePortfolio();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const { scrollYProgress } = useScroll();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setSelectedIndex(0);
      setTimeout(() => searchInputRef.current?.focus(), 80);
    }
  }, [searchOpen]);

  const searchResults = useMemo<SearchResultItem[]>(() => {
    const q = query.trim().toLowerCase();

    const actionMatches: SearchResultItem[] = [
      {
        id: 'act-dashboard',
        kind: 'ACTION' as const,
        kicker: 'WORKSPACE // STUDIO',
        title: 'Open Portfolio Studio Dashboard',
        meta: 'Manage profile, projects, credentials, skills & media',
        targetSection: 'dashboard',
      },
      {
        id: 'act-theme',
        kind: 'ACTION' as const,
        kicker: 'APPEARANCE // THEME',
        title: `Switch to ${theme === 'dark' ? 'Warm Cream Light' : 'PC935 Dark'} Mode`,
        meta: 'Toggle approved 5-colour theme',
        targetSection: 'theme',
      },
    ].filter((a) => !q || a.title.toLowerCase().includes(q) || a.kicker.toLowerCase().includes(q));

    const sectionMatches: SearchResultItem[] = COMMAND_PALETTE_LINKS.filter(
      (s) => !q || s.label.toLowerCase().includes(q) || s.kicker.toLowerCase().includes(q)
    ).map((s) => ({
      id: `sec-${s.id}`,
      kind: 'SECTION',
      kicker: s.kicker,
      title: s.label,
      meta: 'Navigate to section',
      targetSection: s.id,
    }));

    const projectMatches: SearchResultItem[] = projects
      .filter(
        (p) =>
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.techStack.some((t) => t.toLowerCase().includes(q))
      )
      .map((p) => ({
        id: p.id,
        kind: 'PROJECT',
        kicker: `${p.code} // ${p.status.toUpperCase()}`,
        title: p.name,
        meta: p.category,
        targetSection: 'operations',
      }));

    const credMatches: SearchResultItem[] = credentials
      .filter((c) => !q || c.name.toLowerCase().includes(q) || c.issuer.toLowerCase().includes(q))
      .map((c) => ({
        id: c.id,
        kind: 'CREDENTIAL',
        kicker: `CREDENTIAL // ${c.status.toUpperCase()}`,
        title: c.name,
        meta: c.issuer,
        targetSection: 'certifications',
      }));

    const skillMatches: SearchResultItem[] = skills
      .filter((s) => q && (s.name.toLowerCase().includes(q) || s.category.toLowerCase().includes(q)))
      .map((s) => ({
        id: s.id,
        kind: 'SKILL',
        kicker: `ARSENAL // ${s.category.toUpperCase()}`,
        title: s.name,
        meta: s.usedFor,
        targetSection: 'arsenal',
      }));

    return q
      ? [...actionMatches, ...projectMatches, ...skillMatches, ...credMatches, ...sectionMatches].slice(0, 8)
      : [...actionMatches, ...sectionMatches, ...projectMatches].slice(0, 8);
  }, [query, projects, credentials, skills, theme]);

  const activateResult = (res: SearchResultItem) => {
    setSearchOpen(false);
    if (res.id === 'act-dashboard') {
      onOpenDashboard();
    } else if (res.id === 'act-theme') {
      onToggleTheme();
    } else if (res.kind === 'PROJECT') {
      onNavigate('operations');
      onSelectProject(res.id);
    } else if (res.kind === 'SKILL') {
      onNavigate('arsenal');
      onSelectSkill(res.id);
    } else {
      onNavigate(res.targetSection);
    }
  };

  const handlePaletteKeyDown = (e: React.KeyboardEvent) => {
    if (!searchResults.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % searchResults.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + searchResults.length) % searchResults.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      activateResult(searchResults[selectedIndex] ?? searchResults[0]);
    }
  };

  const handleNavClick = (id: string) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <>
      {/* Subtle Scroll Progress Indicator */}
      <motion.div
        style={{
          scaleX: scrollYProgress,
          transformOrigin: '0% 50%',
          background: 'linear-gradient(90deg, var(--color-gold), var(--color-beige))',
        }}
        className="fixed top-0 left-0 right-0 z-[60] h-[2px] pointer-events-none"
        aria-hidden="true"
      />

      {/* Announcement Marquee Bar (PC935 Black) */}
      <div
        className="relative z-40 w-full overflow-hidden border-b py-2 text-[10px] font-semibold tracking-[0.22em] uppercase"
        style={{
          backgroundColor: 'var(--color-pc935)',
          borderColor: 'rgba(216, 195, 165, 0.18)',
          color: 'var(--color-cream)',
        }}
      >
        <div className="animate-marquee items-center gap-8">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span key={idx} className="inline-flex items-center gap-8 whitespace-nowrap">
              <span className="inline-flex items-center gap-2">
                <span
                  className="inline-block h-1.5 w-1.5 rounded-full"
                  style={{
                    backgroundColor: idx % 2 === 0 ? 'var(--color-gold)' : 'var(--color-beige)',
                  }}
                />
                {item}
              </span>
              <span className="opacity-40" aria-hidden="true">
                •
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* Floating Pill Header */}
      <header className="fixed top-11 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none">
        <nav
          aria-label="Primary Navigation"
          className={`pointer-events-auto flex items-center justify-between gap-4 md:gap-7 rounded-full px-5 py-2.5 transition-all duration-500 ${
            scrolled ? 'glass-pill' : 'backdrop-blur-xl border border-[#D8C3A5]/25 bg-[#241F21]/75'
          }`}
          style={{
            minWidth: 'min(94vw, 880px)',
            color: scrolled ? 'var(--text-ink)' : '#F5EBDD',
          }}
        >
          {/* Brand Monogram */}
          <button
            type="button"
            onClick={() => handleNavClick('hero')}
            className="flex items-center gap-2.5 text-left group cursor-pointer shrink-0"
          >
            <span
              className="flex h-8 w-8 items-center justify-center rounded-full border transition-transform duration-300 group-hover:scale-105"
              style={{ borderColor: 'var(--color-gold)', color: 'var(--color-gold)' }}
            >
              <Shield className="h-3.5 w-3.5" />
            </span>
            <span className="font-serif-editorial text-lg font-semibold tracking-tight">
              {profile.brand}{' '}
              <span className="opacity-60 font-normal text-sm">{profile.subBrand}</span>
            </span>
          </button>

          {/* Desktop Nav Links with Shared-Layout Active Tab */}
          <div className="hidden lg:flex items-center gap-6">
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleNavClick(link.id)}
                  className="relative py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] transition-opacity hover:opacity-100 cursor-pointer"
                  style={{ opacity: isActive ? 1 : 0.72 }}
                >
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="activeNavTab"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute left-0 right-0 -bottom-0.5 h-[2px]"
                      style={{ backgroundColor: 'var(--color-gold)' }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenDashboard}
              aria-label="Open Portfolio Studio Dashboard"
              className="flex h-9 items-center gap-1.5 rounded-full border px-3 text-[10px] font-semibold uppercase tracking-[0.18em] transition-all hover:scale-105 cursor-pointer"
              style={{ borderColor: 'var(--color-gold)', color: 'var(--color-gold)' }}
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Studio</span>
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Open command palette"
              className="flex h-9 items-center gap-2 rounded-full border px-3 text-[10px] font-semibold uppercase tracking-[0.18em] transition-all hover:scale-105 active:scale-95 cursor-pointer"
              style={{ borderColor: 'var(--hairline)' }}
            >
              <Search className="h-3.5 w-3.5" style={{ color: 'var(--color-gold)' }} />
              <span className="hidden sm:inline opacity-75">⌘K</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              className="flex h-9 w-9 items-center justify-center rounded-full border transition-all hover:scale-105 active:scale-95 cursor-pointer"
              style={{ borderColor: 'var(--hairline)' }}
            >
              {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="flex lg:hidden h-9 w-9 items-center justify-center rounded-full border cursor-pointer"
              style={{ borderColor: 'var(--hairline)' }}
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </nav>
      </header>

      {/* Full-Screen Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-50 flex flex-col justify-between p-6 sm:p-10 overflow-y-auto"
            style={{ backgroundColor: 'var(--bg-paper)', color: 'var(--text-ink)' }}
          >
            <div className="flex items-center justify-between">
              <span className="type-kicker" style={{ color: 'var(--color-gold)' }}>
                NAVIGATION // {profile.brand}
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="flex h-11 w-11 items-center justify-center rounded-full border cursor-pointer"
                style={{ borderColor: 'var(--hairline)' }}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex flex-col gap-3 my-8">
              {NAV_LINKS.map((link, idx) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleNavClick(link.id)}
                  className="group flex items-baseline gap-4 border-b pb-3.5 text-left cursor-pointer"
                  style={{ borderColor: 'var(--hairline)' }}
                >
                  <span className="type-kicker" style={{ color: 'var(--color-gold)' }}>
                    0{idx + 1}
                  </span>
                  <span className="type-headline transition-transform duration-300 group-hover:translate-x-2">
                    {link.label}
                  </span>
                </button>
              ))}
            </nav>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenDashboard();
                }}
                className="flex-1 text-center rounded-full px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#F5EBDD] cursor-pointer"
                style={{ backgroundColor: 'var(--color-pc935)' }}
              >
                Open Studio Dashboard
              </button>
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border px-5 py-3.5 text-[11px] font-semibold uppercase tracking-[0.22em]"
                style={{ borderColor: 'var(--hairline)' }}
              >
                GitHub
              </a>
              <button
                type="button"
                onClick={onToggleTheme}
                className="rounded-full border px-5 py-3.5 text-[11px] font-semibold uppercase tracking-[0.22em] cursor-pointer"
                style={{ borderColor: 'var(--hairline)' }}
              >
                {theme === 'dark' ? 'Warm Cream' : 'PC935 Dark'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full-Screen Command Palette (Ctrl+K / Cmd+K) */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette and portfolio search"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onKeyDown={handlePaletteKeyDown}
            className="fixed inset-0 z-50 overflow-y-auto p-6 sm:p-12"
            style={{
              backgroundColor: 'var(--glass-bg-strong)',
              backdropFilter: 'blur(28px)',
              color: 'var(--text-ink)',
            }}
          >
            <div className="mx-auto max-w-6xl">
              <div className="flex items-center justify-between mb-8">
                <span className="type-kicker" style={{ color: 'var(--color-gold)' }}>
                  COMMAND PALETTE // USE ↑ ↓ ENTER TO NAVIGATE
                </span>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close command palette"
                  className="flex h-11 w-11 items-center justify-center rounded-full border cursor-pointer"
                  style={{ borderColor: 'var(--hairline)' }}
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelectedIndex(0);
                }}
                placeholder="Jump to section, switch theme, or search AttackTrace, AEGIS, IBM..."
                className="w-full bg-transparent border-b pb-4 font-serif-editorial text-2xl sm:text-5xl outline-none placeholder:opacity-35"
                style={{ borderColor: 'var(--hairline)' }}
              />

              {/* Quick Section Navigation Pills */}
              <div className="mt-6 flex flex-wrap items-center gap-2">
                {COMMAND_PALETTE_LINKS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      onNavigate(item.id);
                    }}
                    className="rounded-full border px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] transition-colors hover:border-[#C6A66B] cursor-pointer"
                    style={{ borderColor: 'var(--hairline)', color: 'var(--text-muted)' }}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* 4-Column Result Grid */}
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {searchResults.map((res, idx) => {
                  const isSelected = idx === selectedIndex;
                  return (
                    <button
                      key={res.id}
                      type="button"
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={() => activateResult(res)}
                      className="group glass-card rounded-2xl p-5 text-left transition-all duration-200 cursor-pointer"
                      style={{
                        borderColor: isSelected ? 'var(--color-gold)' : 'var(--hairline)',
                        boxShadow: isSelected ? 'var(--shadow-gold)' : undefined,
                      }}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span className="type-micro" style={{ color: 'var(--color-gold)' }}>
                          {res.kicker}
                        </span>
                        <ArrowUpRight className="h-4 w-4 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </div>
                      <h3 className="font-serif-editorial text-xl font-medium leading-snug mb-1.5">
                        {res.title}
                      </h3>
                      <p className="text-xs line-clamp-2" style={{ color: 'var(--text-muted)' }}>
                        {res.meta}
                      </p>
                    </button>
                  );
                })}
              </div>

              {searchResults.length === 0 && (
                <p className="mt-12 text-center font-serif-editorial text-2xl opacity-60">
                  No matching sections, projects, or skills found.
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
