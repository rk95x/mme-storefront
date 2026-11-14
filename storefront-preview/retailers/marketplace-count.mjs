const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const totals = document.querySelectorAll('.marketplace-value');
const duration = 1400;

function countUp(total) {
  const target = Number(total.value);
  const label = total.firstElementChild.textContent;
  const format = new Intl.NumberFormat('en-GB', {
    notation: 'compact',
    maximumFractionDigits: label.includes('.') ? 1 : 0,
    roundingMode: 'trunc',
  });
  const counter = document.createElement('span');
  counter.className = 'marketplace-counter';
  counter.setAttribute('aria-hidden', 'true');
  counter.textContent = '0';
  total.append(counter);

  const start = performance.now();
  function tick(now) {
    const progress = Math.min(1, (now - start) / duration);
    if (progress >= 1 || !motion.matches) {
      counter.remove();
      return;
    }
    const eased = 1 - (1 - progress) ** 3;
    counter.textContent = format.format(Math.floor(target * eased)).toUpperCase();
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const {target, intersectionRatio} of entries) {
      if (intersectionRatio < 0.5 || !motion.matches) continue;
      observer.unobserve(target);
      countUp(target);
    }
  }, {threshold: 0.5});

  totals.forEach(total => observer.observe(total));
}
