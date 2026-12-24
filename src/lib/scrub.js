/** GSAP is loaded on demand so it never delays the first paint. */
export const loadGsap = () => import('gsap').then((module) => module.gsap);

/** Runs `task` once the browser is idle, or on the first scroll if that comes sooner. */
export function whenIdle(task) {
  let done = false;
  const run = () => {
    if (done) return;
    done = true;
    window.removeEventListener('scroll', run);
    task();
  };
  window.addEventListener('scroll', run, { passive: true, once: true });
  const id = window.requestIdleCallback ? requestIdleCallback(run, { timeout: 1500 }) : setTimeout(run, 300);
  return () => {
    done = true;
    window.removeEventListener('scroll', run);
    if (window.cancelIdleCallback) cancelIdleCallback(id);
    else clearTimeout(id);
  };
}

/**
 * Ties a paused GSAP animation to scroll position while `target` is on screen.
 * Position is read live, so content above can change height without breaking it.
 * `pace` slows the animation down on fast scrolls: seconds it takes to play from start to end.
 */
export function scrub({ gsap, animation, target, getProgress, smooth = 0.45, pace = 0 }) {
  // A finger is already smooth. Extra smoothing makes the page trail behind it.
  if (window.matchMedia('(pointer: coarse)').matches) smooth = Math.min(smooth, 0.12);
  const update = () => {
    const progress = gsap.utils.clamp(0, 1, getProgress());
    const duration = Math.max(smooth, Math.abs(progress - animation.progress()) * pace);
    gsap.to(animation, { progress, duration, ease: 'power2.out', overwrite: true });
  };
  // A fast scroll can report several changes at once. Only the last one is current.
  const observer = new IntersectionObserver((entries) => {
    window.removeEventListener('scroll', update);
    if (entries.at(-1).isIntersecting) window.addEventListener('scroll', update, { passive: true });
    update();
  });
  observer.observe(target);
  // Opening a card or resizing the window moves things without a scroll.
  const sizes = new ResizeObserver(update);
  sizes.observe(target);
  return () => {
    observer.disconnect();
    sizes.disconnect();
    window.removeEventListener('scroll', update);
    gsap.killTweensOf(animation);
  };
}

/** Phones get their own version of the bigger animations. Matches the CSS breakpoint. */
export const isPhone = () => window.matchMedia('(max-width: 767.98px)').matches;

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
