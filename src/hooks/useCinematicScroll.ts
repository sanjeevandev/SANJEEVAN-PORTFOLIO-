import { useCallback, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const GRAND_EASE = 'power4.out';

export const useCinematicScroll = (enabled: boolean) => {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    // 1. Initialize Lenis smooth scroll & synchronize with GSAP ScrollTrigger
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.25,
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
        const yOffset = isMobile ? 18 : 32;
        const dur = isMobile ? 0.55 : 0.85;

        // HERO: Cinematic initial reveal
        const heroTl = gsap.timeline({ defaults: { ease: GRAND_EASE, clearProps: 'transform' } });
        heroTl
          .fromTo(
            '[data-hero-bg]',
            { scale: 1.08 },
            { scale: 1, duration: 1.35, ease: 'power2.out' }
          )
          .fromTo(
            '[data-hero-line]',
            { y: isMobile ? 18 : 32, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.82, stagger: 0.09 },
            0.08
          )
          .fromTo(
            '[data-hero-portrait]',
            { opacity: 0, scale: 0.94, y: 22 },
            { opacity: 1, scale: 1, y: 0, duration: 0.9 },
            0.2
          )
          .fromTo(
            '[data-hero-card]',
            { opacity: 0, y: 24 },
            { opacity: 1, y: 0, duration: 0.82 },
            0.32
          );

        // HERO: Dual-layer scroll parallax (Desktop only, bounded inside #hero)
        if (!isMobile) {
          gsap.to('[data-hero-foreground]', {
            y: 68,
            opacity: 0.25,
            ease: 'none',
            scrollTrigger: {
              trigger: '#hero',
              start: 'top top',
              end: 'bottom top',
              scrub: 0.5,
              invalidateOnRefresh: true,
            },
          });

          gsap.to('[data-hero-bg]', {
            y: -40,
            scale: 1.05,
            ease: 'none',
            scrollTrigger: {
              trigger: '#hero',
              start: 'top top',
              end: 'bottom top',
              scrub: 0.6,
              invalidateOnRefresh: true,
            },
          });
        }

        // SECTION DIVIDERS: Progressive horizontal line draw
        gsap.utils.toArray<HTMLElement>('[data-scroll-divider]').forEach((el) => {
          gsap.fromTo(
            el,
            { scaleX: 0, transformOrigin: 'left center' },
            {
              scaleX: 1,
              duration: 0.9,
              ease: GRAND_EASE,
              clearProps: 'transform',
              scrollTrigger: {
                trigger: el,
                start: 'top 92%',
                toggleActions: 'play none none reverse',
              },
            }
          );
        });

        // MASKED HEADINGS: Editorial curtain reveal
        gsap.utils.toArray<HTMLElement>('[data-scroll-mask]').forEach((el) => {
          gsap.fromTo(
            el,
            { clipPath: 'inset(0 0 100% 0)', y: isMobile ? 16 : 26, opacity: 0 },
            {
              clipPath: 'inset(0 0 0% 0)',
              y: 0,
              opacity: 1,
              duration: 0.88,
              ease: GRAND_EASE,
              clearProps: 'clipPath,transform',
              scrollTrigger: {
                trigger: el,
                start: 'top 88%',
                toggleActions: 'play none none reverse',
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
            { y: yOffset, scale: 0.97, opacity: 0 },
            {
              y: 0,
              scale: 1,
              opacity: 1,
              duration: dur,
              stagger: isMobile ? 0.05 : 0.08,
              ease: GRAND_EASE,
              clearProps: 'transform',
              scrollTrigger: {
                trigger: group,
                start: 'top 88%',
                toggleActions: 'play none none reverse',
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
                scrub: 0.45,
                invalidateOnRefresh: true,
              },
            }
          );
        }

        // TIMELINE MILESTONES: Smooth directional entrance
        gsap.utils.toArray<HTMLElement>('[data-timeline-card]').forEach((card) => {
          gsap.fromTo(
            card,
            { x: isMobile ? 0 : -18, y: yOffset, opacity: 0 },
            {
              x: 0,
              y: 0,
              opacity: 1,
              duration: dur,
              ease: GRAND_EASE,
              clearProps: 'transform',
              scrollTrigger: {
                trigger: card,
                start: 'top 88%',
                toggleActions: 'play none none reverse',
              },
            }
          );
        });

        // SINGLE REVEAL ELEMENTS (Terminal, Contact shell, Footer)
        gsap.utils.toArray<HTMLElement>('[data-scroll-reveal]').forEach((el) => {
          gsap.fromTo(
            el,
            { y: yOffset, scale: 0.985, opacity: 0 },
            {
              y: 0,
              scale: 1,
              opacity: 1,
              duration: dur,
              ease: GRAND_EASE,
              clearProps: 'transform',
              scrollTrigger: {
                trigger: el,
                start: 'top 88%',
                toggleActions: 'play none none reverse',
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
