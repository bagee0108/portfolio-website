/**
 * Site-wide motion: smooth scrolling, scroll reveals, the experience
 * timeline, the pinned MarketLens steps and magnetic buttons.
 *
 * Everything sits inside gsap.matchMedia, so it is built only when the
 * visitor allows motion, and torn down (styles reverted, Lenis destroyed)
 * if they switch reduced motion on while the page is open. With reduced
 * motion, or before this script runs, the page is complete and static:
 * nothing here hides content up front.
 *
 * Reveals only touch elements that start below the fold. Anything already
 * on screen at load is left alone, so there is no flash of hidden content.
 * They animate opacity and transform only, never visibility, so revealed-
 * later content stays focusable and readable by screen readers.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

gsap.registerPlugin(ScrollTrigger, SplitText);

/** UI motion stays within 200–700 ms. */
const EASE = 'power3.out';
const REVEAL_START = 'top 88%';

const belowFold = (el: Element) => el.getBoundingClientRect().top > window.innerHeight;

const mm = gsap.matchMedia();

mm.add(
  {
    motion: '(prefers-reduced-motion: no-preference)',
    desktop: '(min-width: 1024px)',
    finePointer: '(hover: hover) and (pointer: fine)',
  },
  (context) => {
    const { motion, desktop, finePointer } = context.conditions as Record<string, boolean>;
    if (!motion) return;

    // Smooth scrolling, driven by GSAP's ticker so ScrollTrigger and Lenis
    // read the same frame. Touch scrolling stays native (Lenis default).
    const lenis = new Lenis({ autoRaf: false });
    lenis.on('scroll', ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // Same-page anchors (nav, "See the work", skip link) glide through
    // Lenis, then move focus to the target as a native jump would.
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[href*="#"]');
      if (!a || a.target) return;
      const url = new URL(a.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash) return;
      const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!target) return;
      e.preventDefault();
      // Lenis honours the target's scroll-margin-top itself.
      lenis.scrollTo(target, { duration: 0.9 });
      history.pushState(null, '', url.hash);
      if (!target.matches('a, button, input, select, textarea, [tabindex]')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    };
    document.addEventListener('click', onClick);

    // Headings rise line by line out of a mask. SplitText keeps the
    // heading's accessible name (aria-label) and hides the line wrappers.
    const splits: SplitText[] = [];
    let alive = true;
    document.fonts.ready.then(() => {
      if (!alive) return; // reduced motion switched on while fonts loaded
      context.add(() => {
        for (const el of document.querySelectorAll<HTMLElement>('[data-split]')) {
          if (!belowFold(el)) continue;
          splits.push(
            SplitText.create(el, {
              type: 'lines',
              mask: 'lines',
              autoSplit: true,
              onSplit: (self) =>
                gsap.from(self.lines, {
                  yPercent: 105,
                  duration: 0.7,
                  ease: EASE,
                  stagger: 0.08,
                  scrollTrigger: { trigger: el, start: REVEAL_START, once: true },
                }),
            }),
          );
        }
      });
    });

    // Cards, result tiles and timeline entries fade up in a stagger, a
    // batch at a time as they enter.
    const reveal = gsap.utils.toArray<HTMLElement>('[data-reveal]').filter(belowFold);
    if (reveal.length) {
      gsap.set(reveal, { opacity: 0, y: 28 });
      ScrollTrigger.batch(reveal, {
        start: REVEAL_START,
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, { opacity: 1, y: 0, duration: 0.6, ease: EASE, stagger: 0.08, overwrite: true }),
      });
    }

    // The experience line draws down as the list scrolls past.
    for (const list of document.querySelectorAll<HTMLElement>('[data-timeline]')) {
      const line = list.querySelector('[data-timeline-line]');
      if (!line) continue;
      gsap.fromTo(
        line,
        { scaleY: 0 },
        { scaleY: 1, ease: 'none', scrollTrigger: { trigger: list, start: 'top 75%', end: 'bottom 60%', scrub: 0.4 } },
      );
    }

    // MarketLens steps: on wide screens, where all five sit in one row,
    // their section (heading and steps) holds in the middle of the
    // viewport while scrolling walks the current step through. Pinning the
    // row alone left it floating without its heading. Clicking a step still works; scrolling only moves the
    // highlight when it reaches a different step.
    if (desktop) {
      for (const list of document.querySelectorAll<HTMLElement>('[data-steps]')) {
        const steps = [...list.querySelectorAll<HTMLButtonElement>('[data-step]')];
        if (steps.length < 2) continue;
        let shown = -1;
        const section = list.closest('section') ?? list;
        ScrollTrigger.create({
          trigger: section,
          pin: section,
          // The case page's section list is a flex column, where
          // ScrollTrigger turns pin spacing off by default and the next
          // section would scroll underneath the pinned one.
          pinSpacing: true,
          start: () => (section.offsetHeight < window.innerHeight ? 'center center' : 'top top'),
          end: () => `+=${steps.length * window.innerHeight * 0.35}`,
          onUpdate: (self) => {
            const i = Math.min(steps.length - 1, Math.floor(self.progress * steps.length));
            if (i === shown) return;
            shown = i;
            steps.forEach((s, k) => (k === i ? s.setAttribute('aria-current', 'step') : s.removeAttribute('aria-current')));
          },
        });
      }
    }

    // Buttons lean a few pixels toward the cursor.
    const magnets: (() => void)[] = [];
    if (finePointer) {
      for (const btn of document.querySelectorAll<HTMLElement>('.btn')) {
        const toX = gsap.quickTo(btn, 'x', { duration: 0.4, ease: EASE });
        const toY = gsap.quickTo(btn, 'y', { duration: 0.4, ease: EASE });
        const move = (e: PointerEvent) => {
          const r = btn.getBoundingClientRect();
          toX(gsap.utils.clamp(-6, 6, (e.clientX - (r.left + r.width / 2)) * 0.2));
          toY(gsap.utils.clamp(-4, 4, (e.clientY - (r.top + r.height / 2)) * 0.3));
        };
        const leave = () => {
          toX(0);
          toY(0);
        };
        btn.addEventListener('pointermove', move);
        btn.addEventListener('pointerleave', leave);
        magnets.push(() => {
          btn.removeEventListener('pointermove', move);
          btn.removeEventListener('pointerleave', leave);
        });
      }
    }

    return () => {
      alive = false;
      document.removeEventListener('click', onClick);
      magnets.forEach((off) => off());
      splits.forEach((s) => s.revert());
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  },
);
