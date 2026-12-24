import { isPhone, prefersReducedMotion, whenIdle } from './scrub';

/** Glides mouse wheel and trackpad scrolling. Phones already do this well, so they never download it. */
export function smoothScroll() {
  if (isPhone() || prefersReducedMotion() || !window.matchMedia('(hover: hover)').matches) return undefined;

  let lenis;
  let frame = 0;
  let cancelled = false;
  const cancelIdle = whenIdle(async () => {
    const { default: Lenis } = await import('lenis');
    if (cancelled) return;
    lenis = new Lenis({
      duration: 0.8,
      easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)),
      wheelMultiplier: 0.85,
      // Top speed: a hard flick can only pull the page so far ahead of where it is now.
      virtualScroll: (wheel) => {
        const limit = window.innerHeight * 0.5;
        const ahead = lenis.targetScroll - lenis.animatedScroll;
        wheel.deltaY = Math.min(Math.max(wheel.deltaY, -limit - ahead), limit - ahead);
      },
      prevent: (node) => node.nodeName === 'DIALOG',
    });

    // Runs only while the page is gliding, then sleeps until the next wheel event.
    const tick = (time) => {
      lenis.raf(time);
      frame = lenis.isScrolling === 'smooth' ? requestAnimationFrame(tick) : 0;
    };
    lenis.on('virtual-scroll', () => {
      if (frame) return;
      lenis.time = performance.now();
      frame = requestAnimationFrame(tick);
    });
  });

  return () => {
    cancelled = true;
    cancelIdle();
    cancelAnimationFrame(frame);
    lenis?.destroy();
  };
}
