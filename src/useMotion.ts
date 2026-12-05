import { useEffect } from 'react';

/**
 * Page-wide behaviour:
 * - [data-reveal] elements fade up once as they enter the viewport;
 * - .frame elements open (.is-open) once well in view;
 * - [data-spot] elements follow the pointer with a soft spotlight (--x, --y);
 * - html --scroll (0..1 over the first 700px) and --progress (0..1 over the page).
 * The reveal-ready class that hides elements is added here and only when motion is allowed,
 * so nothing stays hidden without JavaScript or with reduced motion.
 */
export function useMotion() {
  useEffect(() => {
    const root = document.documentElement;
    const reduced =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      root.dataset.motion === 'off';

    let frame = 0;
    const update = () => {
      frame = 0;
      const max = Math.max(document.body.scrollHeight - window.innerHeight, 1);
      root.style.setProperty('--scroll', String(Math.min(window.scrollY / 700, 1)));
      root.style.setProperty('--progress', String(Math.min(window.scrollY / max, 1)));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    const onPointer = (event: PointerEvent) => {
      const spot = (event.target as Element | null)?.closest<HTMLElement>('[data-spot]');
      if (!spot) return;
      const rect = spot.getBoundingClientRect();
      spot.style.setProperty('--x', `${event.clientX - rect.left}px`);
      spot.style.setProperty('--y', `${event.clientY - rect.top}px`);
    };
    document.addEventListener('pointermove', onPointer, { passive: true });

    const observers: IntersectionObserver[] = [];
    if (!reduced) {
      root.classList.add('reveal-ready');
      const seen = (selector: string, className: string, threshold: number, margin = '0px') => {
        const observer = new IntersectionObserver(
          (entries) =>
            entries.forEach((entry) => {
              if (!entry.isIntersecting) return;
              entry.target.classList.add(className);
              observer.unobserve(entry.target);
            }),
          { threshold, rootMargin: margin },
        );
        document.querySelectorAll(selector).forEach((el) => observer.observe(el));
        observers.push(observer);
      };
      seen('[data-reveal]', 'is-visible', 0.12, '0px 0px -6% 0px');
      seen('.frame', 'is-open', 0.25);
    }

    // slides: when a slide's content is taller than the screen, zoom it down to fit
    const slideMedia = window.matchMedia('(min-width: 900px) and (min-height: 640px)');
    const fit = () => {
      document
        .querySelectorAll<HTMLElement>('section.slide:not(.cta) > .container')
        .forEach((box) => {
          box.style.zoom = '';
          if (!slideMedia.matches) return;
          const section = box.parentElement as HTMLElement;
          const cs = getComputedStyle(section);
          const room =
            window.innerHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
          const need = box.scrollHeight;
          if (need > room) box.style.zoom = String(Math.max(0.7, room / need));
        });
    };
    fit();
    let fitFrame = 0;
    const refit = () => {
      cancelAnimationFrame(fitFrame);
      fitFrame = requestAnimationFrame(fit);
    };
    window.addEventListener('resize', refit);
    document.fonts?.ready.then(refit).catch(() => {});
    const late = window.setTimeout(refit, 1500);

    return () => {
      window.removeEventListener('resize', refit);
      window.clearTimeout(late);
      cancelAnimationFrame(fitFrame);
      observers.forEach((o) => o.disconnect());
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      document.removeEventListener('pointermove', onPointer);
      cancelAnimationFrame(frame);
      root.classList.remove('reveal-ready');
    };
  }, []);
}
