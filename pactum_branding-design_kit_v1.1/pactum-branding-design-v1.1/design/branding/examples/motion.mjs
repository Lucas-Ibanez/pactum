/** Dependency-free motion. Only call after an actual UI interaction. */
export const pactumMotion = Object.freeze({
  duration: { fast: 120, standard: 180, panel: 220, page: 280 },
  easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
  distance: { enter: 8, panel: 12 },
});

/** Returns a cleanup function. It also stops when reduced-motion is enabled. */
export function enterPactum(element, { panel = false } = {}) {
  if (!element || typeof window === 'undefined') return () => {};
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (preference.matches || typeof element.animate !== 'function') return () => {};
  const distance = panel ? pactumMotion.distance.panel : pactumMotion.distance.enter;
  const offset = panel ? `translateX(${distance}px)` : `translateY(${distance}px)`;
  const animation = element.animate(
    [{ opacity: 0.6, transform: offset }, { opacity: 1, transform: 'none' }],
    { duration: panel ? pactumMotion.duration.panel : pactumMotion.duration.standard, easing: pactumMotion.easing },
  );
  const onPreference = () => { if (preference.matches) animation.cancel(); };
  preference.addEventListener('change', onPreference);
  const cleanup = () => { animation.cancel(); preference.removeEventListener('change', onPreference); };
  animation.addEventListener('finish', () => preference.removeEventListener('change', onPreference), { once: true });
  return cleanup;
}
