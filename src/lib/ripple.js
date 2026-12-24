import { prefersReducedMotion } from './scrub';

/** Pointer handler: sends a wave outward from the letter that was pressed. */
export function ripple(event) {
  const source = event.target.closest('.letter');
  if (!source || prefersReducedMotion()) return;
  const from = source.getBoundingClientRect();
  for (const letter of event.currentTarget.querySelectorAll('.wave .letter')) {
    const box = letter.getBoundingClientRect();
    const x = box.left - from.left;
    const distance = Math.hypot(x, box.top - from.top) / from.height;
    const lift = 0.42 / (1 + distance * 0.22);
    const turn = (Math.sign(x) || 1) * 60 * lift;
    letter.animate(
      [
        { translate: '0 0', rotate: '0deg', easing: 'ease-out' },
        { translate: `0 ${-lift}em`, rotate: `${turn}deg`, offset: 0.35, easing: 'ease-in-out' },
        { translate: '0 0.03em', rotate: `${turn * -0.2}deg`, offset: 0.75, easing: 'ease-in-out' },
        { translate: '0 0', rotate: '0deg' },
      ],
      { duration: 700, delay: distance * 55 },
    );
  }
}
