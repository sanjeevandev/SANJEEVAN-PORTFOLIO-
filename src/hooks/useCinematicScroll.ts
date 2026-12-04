import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const GRAND_EASE = 'power3.out';

export const useCinematicScroll = (enabled: boolean) => {
  useEffect(() => {
    if (!enabled) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    // 1. Initialize Lenis smooth scroll & synchronize with GSAP ScrollTrigger
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // 2. GSAP Context + MatchMedia for Desktop vs Mobile simplification
    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      mm.add(
        {
          isDesktop: '(min-width: 768px)',
          isMobile: '(max-width: 767px)',
        },
        (mediaCtx) => {
          const isMobile = Boolean(mediaCtx.conditions?.isMobile);
          const yOffset = isMobile ? 16 : 30;
          const dur = isMobile ? 0.55 : 0.8;

          // HERO: Cinematic initial reveal
          const heroTl = gsap.timeline({ defaults: { ease: GRAND_EASE } });
          heroTl
            .fromTo(
              '[data-hero-bg]',
              { scale: 1.08 },
              { scale: 1, duration: 1.4, ease: 'power2.out' }
            )
            .fromTo(
              '[data-hero-line]',
              { y: isMobile ? 20 : 38, opacity: 0 },
              { y: 0, opacity: 1, duration: 0.85, stagger: 0.09 },
              0.12
            )
            .fromTo(
              '[data-hero-portrait]',
              { opacity: 0, scale: 0.95, y: 20 },
              { opacity: 1, scale: 1, y: 0, duration: 0.9 },
              0.25
            )
            .fromTo(
              '[data-hero-card]',
              { opacity: 0, y: 24 },
              { opacity: 1, y: 0, duration: 0.8 },
              0.38
            );

          // HERO: Controlled scroll parallax (Desktop only for smoothness)
          if (!isMobile) {
            gsap.to('[data-hero-foreground]', {
              y: 110,
              opacity: 0.15,
              ease: 'none',
              scrollTrigger: {
                trigger: '#hero',
                start: 'top top',
                end: 'bottom top',
                scrub: 0.6,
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
                scrollTrigger: {
                  trigger: el,
                  start: 'top 90%',
                  toggleActions: 'play none none reverse',
                },
              }
            );
          });

          // ABOUT: Masked heading reveal + progressive text
          gsap.utils.toArray<HTMLElement>('[data-scroll-mask]').forEach((el) => {
            gsap.fromTo(
              el,
              { clipPath: 'inset(0 0 100% 0)', y: 18, opacity: 0 },
              {
                clipPath: 'inset(0 0 0% 0)',
                y: 0,
                opacity: 1,
                duration: 0.85,
                ease: GRAND_EASE,
                scrollTrigger: {
                  trigger: el,
                  start: 'top 86%',
                  toggleActions: 'play none none reverse',
                },
              }
            );
          });

          // IMAGE CLIP-PATH & SCALE REVEALS (Projects & Skills)
          gsap.utils.toArray<HTMLElement>('[data-scroll-image]').forEach((imgWrap) => {
            gsap.fromTo(
              imgWrap,
              {
                clipPath: isMobile ? 'inset(0% 0% 0% 0%)' : 'inset(8% 0% 8% 0%)',
                scale: isMobile ? 1.02 : 1.08,
              },
              {
                clipPath: 'inset(0% 0% 0% 0%)',
                scale: 1,
                duration: isMobile ? 0.65 : 1.0,
                ease: GRAND_EASE,
                scrollTrigger: {
                  trigger: imgWrap,
                  start: 'top 88%',
                  toggleActions: 'play none none reverse',
                },
              }
            );
          });

          // GENERIC STAGGERED GROUPS (About blocks, Projects, Certs, Arsenal, Contact)
          gsap.utils.toArray<HTMLElement>('[data-scroll-group]').forEach((group) => {
            const items = group.querySelectorAll<HTMLElement>('[data-scroll-item]');
            if (!items.length) return;
            gsap.fromTo(
              items,
              { y: yOffset, opacity: 0, scale: isMobile ? 1 : 0.98 },
              {
                y: 0,
                opacity: 1,
                scale: 1,
                duration: dur,
                stagger: isMobile ? 0.05 : 0.08,
                ease: GRAND_EASE,
                scrollTrigger: {
                  trigger: group,
                  start: 'top 84%',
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
                  start: 'top 75%',
                  end: 'bottom 70%',
                  scrub: 0.5,
                },
              }
            );
          }

          // TIMELINE MILESTONES: Individual bidirectional reveal
          gsap.utils.toArray<HTMLElement>('[data-timeline-card]').forEach((card) => {
            gsap.fromTo(
              card,
              { y: yOffset, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: dur,
                ease: GRAND_EASE,
                scrollTrigger: {
                  trigger: card,
                  start: 'top 86%',
                  toggleActions: 'play none none reverse',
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
                scrollTrigger: {
                  trigger: el,
                  start: 'top 86%',
                  toggleActions: 'play none none reverse',
                },
              }
            );
          });
        }
      );
    });

    ScrollTrigger.refresh();

    return () => {
      ctx.revert();
      mm.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [enabled]);
};
