import { useCallback, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const GRAND_EASE = 'power3.out';

export const useCinematicScroll = (enabled: boolean) => {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    // 1. Initialize Lenis smooth scroll & synchronize with GSAP ScrollTrigger
    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.3,
    });
    lenisRef.current = lenis;

    const onLenisScroll = () => {
      ScrollTrigger.update();
    };
    lenis.on('scroll', onLenisScroll);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // 2. GSAP MatchMedia (self-contained context, safe under React StrictMode)
    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: '(min-width: 768px)',
        isMobile: '(max-width: 767px)',
      },
      (mediaCtx) => {
        const isMobile = Boolean(mediaCtx.conditions?.isMobile);
        const yOffset = isMobile ? 14 : 24;
        const dur = isMobile ? 0.5 : 0.72;

        // HERO: Cinematic initial reveal
        const heroTl = gsap.timeline({ defaults: { ease: GRAND_EASE, clearProps: 'transform' } });
        heroTl
          .fromTo(
            '[data-hero-bg]',
            { scale: 1.06 },
            { scale: 1, duration: 1.25, ease: 'power2.out' }
          )
          .fromTo(
            '[data-hero-line]',
            { y: isMobile ? 16 : 28, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.75, stagger: 0.08 },
            0.1
          )
          .fromTo(
            '[data-hero-portrait]',
            { opacity: 0, scale: 0.96, y: 16 },
            { opacity: 1, scale: 1, y: 0, duration: 0.8 },
            0.22
          )
          .fromTo(
            '[data-hero-card]',
            { opacity: 0, y: 18 },
            { opacity: 1, y: 0, duration: 0.75 },
            0.34
          );

        // HERO: Controlled scroll parallax (Desktop only, bounded inside #hero)
        if (!isMobile) {
          gsap.to('[data-hero-foreground]', {
            y: 56,
            opacity: 0.35,
            ease: 'none',
            scrollTrigger: {
              trigger: '#hero',
              start: 'top top',
              end: 'bottom top',
              scrub: 0.4,
              invalidateOnRefresh: true,
            },
          });
        }

        // SECTION DIVIDERS: Progressive horizontal line draw (once, no reverse flicker)
        gsap.utils.toArray<HTMLElement>('[data-scroll-divider]').forEach((el) => {
          gsap.fromTo(
            el,
            { scaleX: 0, transformOrigin: 'left center' },
            {
              scaleX: 1,
              duration: 0.8,
              ease: GRAND_EASE,
              clearProps: 'transform',
              scrollTrigger: {
                trigger: el,
                start: 'top 92%',
                once: true,
              },
            }
          );
        });

        // MASKED HEADINGS: Clean entrance (once, no reverse flicker)
        gsap.utils.toArray<HTMLElement>('[data-scroll-mask]').forEach((el) => {
          gsap.fromTo(
            el,
            { clipPath: 'inset(0 0 100% 0)', y: 14, opacity: 0 },
            {
              clipPath: 'inset(0 0 0% 0)',
              y: 0,
              opacity: 1,
              duration: 0.75,
              ease: GRAND_EASE,
              clearProps: 'clipPath,transform',
              scrollTrigger: {
                trigger: el,
                start: 'top 88%',
                once: true,
              },
            }
          );
        });

        // STAGGERED GROUPS (About, Certs, Arsenal, KPIs)
        gsap.utils.toArray<HTMLElement>('[data-scroll-group]').forEach((group) => {
          const items = group.querySelectorAll<HTMLElement>('[data-scroll-item]');
          if (!items.length) return;
          gsap.fromTo(
            items,
            { y: yOffset, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: dur,
              stagger: isMobile ? 0.04 : 0.06,
              ease: GRAND_EASE,
              clearProps: 'transform',
              scrollTrigger: {
                trigger: group,
                start: 'top 88%',
                once: true,
              },
            }
          );
        });

        // TIMELINE: Scrub-drawn vertical line
        const timelineLine = document.querySelector<HTMLElement>('[data-timeline-progress]');
        const timelineWrap = document.querySelector<HTMLElement>('[data-timeline-wrap]');
        if (timelineLine && timelineWrap) {
          gsap.fromTo(
            timelineLine,
            { scaleY: 0, transformOrigin: 'top center' },
            {
              scaleY: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: timelineWrap,
                start: 'top 78%',
                end: 'bottom 72%',
                scrub: 0.4,
                invalidateOnRefresh: true,
              },
            }
          );
        }

        // TIMELINE MILESTONES: Smooth entrance
        gsap.utils.toArray<HTMLElement>('[data-timeline-card]').forEach((card) => {
          gsap.fromTo(
            card,
            { y: yOffset, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: dur,
              ease: GRAND_EASE,
              clearProps: 'transform',
              scrollTrigger: {
                trigger: card,
                start: 'top 88%',
                once: true,
              },
            }
          );
        });

        // SINGLE REVEAL ELEMENTS (Terminal, Contact shell, Footer)
        gsap.utils.toArray<HTMLElement>('[data-scroll-reveal]').forEach((el) => {
          gsap.fromTo(
            el,
            { y: yOffset, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: dur,
              ease: GRAND_EASE,
              clearProps: 'transform',
              scrollTrigger: {
                trigger: el,
                start: 'top 88%',
                once: true,
              },
            }
          );
        });
      }
    );

    // Refresh ScrollTrigger after fonts & layout changes settle
    let refreshRaf = 0;
    const scheduleRefresh = () => {
      cancelAnimationFrame(refreshRaf);
      refreshRaf = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
    };

    document.fonts?.ready?.then(scheduleRefresh);
    const resizeObserver = new ResizeObserver(scheduleRefresh);
    resizeObserver.observe(document.body);
    window.addEventListener('load', scheduleRefresh);

    return () => {
      cancelAnimationFrame(refreshRaf);
      resizeObserver.disconnect();
      window.removeEventListener('load', scheduleRefresh);
      mm.revert();
      gsap.ticker.remove(tick);
      lenis.off('scroll', onLenisScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [enabled]);

  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -20, duration: 1.0 });
    } else {
      el.scrollIntoView({ behavior: 'auto', block: 'start' });
    }
  }, []);

  return { scrollToSection };
};
