const copy = document.querySelector('.journey-copy');
const heading = copy.querySelector('h2');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');

if ('IntersectionObserver' in window && motion.matches) {
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    if (!motion.matches || copy.matches(':focus-within')) return;

    const items = [...copy.querySelectorAll('h2, .steps > li, .button')];
    const animations = items.map((item, index) => item.animate([
      {opacity: 0, translate: '0 12px'},
      {opacity: 1, translate: '0 0'},
    ], {
      duration: 380,
      delay: index * 60,
      easing: 'cubic-bezier(.2, .65, .3, 1)',
      fill: 'backwards',
    }));

    const listeners = new AbortController();
    const finish = () => animations.forEach(animation => animation.finish());
    copy.addEventListener('focusin', finish, {signal: listeners.signal});
    motion.addEventListener('change', finish, {signal: listeners.signal});
    Promise.allSettled(animations.map(animation => animation.finished))
      .then(() => listeners.abort());
  });

  observer.observe(heading);
}
