import {listingCutout, listingFinish} from '../weekend/contrast-assets.mjs';

const familiesByLabel = [
  ['Motifs', ['MR', 'VHS']],
  ['Monolith', ['MONOLITH']],
  ['Offset', ['OFFSET']],
  ['Contour', ['CONTOUR']],
  ['Datum', ['DATUM_VERTICAL', 'DATUM_LANDSCAPE']],
  ['Classic', ['ARCH', 'SV']],
  ['House numbers', ['NO']],
  ['Coastal', ['CAR']]
];

const categories = [
  {label: 'All signs', image: '/weekend/lifestyle-cottage-v1.png', tone: 'peach', photo: true, matches: () => true},
  {label: 'Number + street', image: '/weekend/hero-tree-cutout-v1.png', tone: 'gold', wording: 'NUMBER_AND_ADDRESS'},
  {label: 'Number only', image: '/weekend/hero-number-cutout-v1.png', tone: 'peach', wording: 'NUMBER_ONLY'},
  {label: 'Street only', product: 'MONOLITH_HORIZONTAL_HOUSE_NAME_V1', tone: 'sand', wording: 'HOUSE_NAME_ONLY'},
  {label: 'Nature & wildlife', product: 'botanical-bee', tone: 'sage', matches: product => ['MR', 'VHS'].includes(product.family)},
  {label: 'Modern & minimal', product: 'MONOLITH_SQUARE_HOUSE_NAME_V1', tone: 'rose', matches: product => ['MONOLITH', 'OFFSET', 'CONTOUR', 'DATUM_VERTICAL', 'DATUM_LANDSCAPE'].includes(product.family)},
  {label: 'Caravan signs', product: 'coastal-hut', tone: 'sand', matches: product => product.family === 'CAR'}
];

const controls = document.querySelector('.range-controls');
const filters = controls.querySelector('.range-categories');
const count = controls.querySelector('.range-count');
const track = document.querySelector('#range-designs');
const previous = controls.querySelector('[data-range-direction="-1"]');
const next = controls.querySelector('[data-range-direction="1"]');

function productCard(product) {
  const finish = listingFinish(product.id);
  const dark = finish === 'anthracite-silver';
  const article = document.createElement('article');
  article.className = 'product';
  const imagePanel = document.createElement('div');
  imagePanel.className = 'product-image ' + (dark ? 'sand' : product.family === 'NO' ? 'clay' : 'sage');
  const image = document.createElement('img');
  image.src = listingCutout(product.id, finish);
  image.alt = '';
  image.loading = 'lazy';
  image.decoding = 'async';
  image.width = image.height = 1280;
  imagePanel.append(image);

  const category = document.createElement('p');
  category.className = 'product-category';
  category.textContent = familiesByLabel.find(([, families]) => families.includes(product.family))[0];
  const title = document.createElement('h3');
  title.textContent = product.name;
  const finishLabel = document.createElement('p');
  finishLabel.textContent = dark ? 'Anthracite & Mirror Silver' : 'Sage & Mirror Gold';
  article.append(imagePanel, category, title, finishLabel);
  return article;
}

function updateArrows() {
  const {scrollLeft, scrollWidth, clientWidth} = track;
  previous.setAttribute('aria-disabled', String(scrollLeft <= 2));
  next.setAttribute('aria-disabled', String(scrollLeft + clientWidth >= scrollWidth - 2));
}

function page(direction) {
  const button = direction < 0 ? previous : next;
  if (button.getAttribute('aria-disabled') === 'true') return;
  const [first, second] = track.children;
  if (!second) return;
  const step = second.offsetLeft - first.offsetLeft;
  const visibleCards = Math.max(1, Math.floor((track.clientWidth + step - first.offsetWidth + 1) / step));
  const target = (Math.round(track.scrollLeft / step) + direction * visibleCards) * step;
  track.scrollTo({left: target, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
}

async function mountRange() {
  const response = await fetch('/retailers/range-products.json');
  if (!response.ok) return;
  const products = await response.json();
  const featured = ['botanical-bee', 'MONOLITH_SQUARE_HOUSE_NAME_V1', 'number-only'];
  const ordered = [...featured.map(id => products.find(product => product.id === id)),
    ...products.filter(product => !featured.includes(product.id))];
  function showGroup(index) {
    const {wording, matches} = categories[index];
    const designs = ordered.filter(wording ? product => product.modes.includes(wording) : matches);
    track.replaceChildren(...designs.map(productCard));
    track.scrollTo({left: 0, behavior: 'instant'});
    [...filters.children].forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    count.textContent = designs.length + (designs.length === 1 ? ' design' : ' designs');
    updateArrows();
  }

  categories.forEach(({label, image, product, tone, photo}, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-controls', track.id);

    const circle = document.createElement('span');
    circle.className = 'range-circle tone-' + tone;
    if (photo) circle.classList.add('range-circle-photo');
    const thumbnail = document.createElement('img');
    thumbnail.src = image || listingCutout(product, listingFinish(product));
    thumbnail.alt = '';
    thumbnail.width = thumbnail.height = 120;
    thumbnail.loading = 'lazy';
    thumbnail.decoding = 'async';
    circle.append(thumbnail);

    const caption = document.createElement('span');
    caption.className = 'range-category-label';
    caption.textContent = label;
    button.append(circle, caption);
    button.addEventListener('click', () => showGroup(index));
    filters.append(button);
  });
  track.classList.add('is-browsable');
  track.tabIndex = 0;
  controls.hidden = false;
  showGroup(0);
  previous.addEventListener('click', () => page(-1));
  next.addEventListener('click', () => page(1));
  track.addEventListener('scroll', updateArrows, {passive: true});
  track.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    page(event.key === 'ArrowLeft' ? -1 : 1);
  });
  new ResizeObserver(updateArrows).observe(track);
}

mountRange().catch(() => {
  // The featured signs and demo link remain available if the range cannot load.
});
