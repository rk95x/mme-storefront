const handoff = document.querySelector('.range-handoff');
const opening = handoff.querySelector('.range-opening');
const range = handoff.querySelector('#range');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
let frame = 0;
let progress = 0;

function render() {
  frame = 0;
  if (!motion.matches) return;

  // The range stays in document flow, so scrolling back reverses the transition.
  const viewport = document.documentElement.clientHeight;
  const rangeTop = range.getBoundingClientRect().top + scrollY;
  const begin = Math.max(0, rangeTop - viewport);
  const end = rangeTop - viewport * .22;
  const next = Math.max(0, Math.min(1, (scrollY - begin) / Math.max(1, end - begin)));
  if (next === progress) return;
  progress = next;
  opening.style.setProperty('--departure', progress);
  opening.style.setProperty('--spread', progress * progress * (3 - 2 * progress));
  opening.classList.toggle('is-opening-past', progress === 1);
}

function schedule() {
  if (motion.matches && !frame) frame = requestAnimationFrame(render);
}

function measure() {
  if (!motion.matches) return;
  const viewport = document.documentElement.clientHeight;
  opening.style.setProperty('--opening-top', Math.min(0, viewport - opening.offsetHeight) + 'px');
  schedule();
}

function updateMotion() {
  handoff.classList.toggle('has-range-motion', motion.matches);
  measure();
}

// Restore the hero when one of its departing controls receives keyboard focus.
opening.addEventListener('focusin', event => {
  if (motion.matches && progress > 0 && event.target.matches(':focus-visible')) {
    scrollTo({top: 0, behavior: 'instant'});
  }
});

addEventListener('scroll', schedule, {passive: true});
addEventListener('resize', measure);
motion.addEventListener('change', updateMotion);
new ResizeObserver(measure).observe(opening);
updateMotion();
