import path from 'node:path';
import {listingImages} from './listing-assets.mjs';
import {darkListingImages} from './contrast-assets.mjs';

// Shared by the local server and static export so they serve the same storefront.
export const overlays = new Map([
  ['retailers/index.html', 'retailers/index.html'],
  ['retailers/retailers.css', 'retailers/retailers.css'],
  ['retailers/demo-link.mjs', 'retailers/demo-link.mjs'],
  ['retailers/hero-reveal.mjs', 'retailers/hero-reveal.mjs'],
  ['retailers/range-handoff.mjs', 'retailers/range-handoff.mjs'],
  ['retailers/range-browser.mjs', 'retailers/range-browser.mjs'],
  ['retailers/journey-reveal.mjs', 'retailers/journey-reveal.mjs'],
  ['retailers/marketplace-count.mjs', 'retailers/marketplace-count.mjs'],
  ['retailers/range-products.json', 'retailers/range-products.json'],
  ['retailers/compact-counter-display.png', 'retailers/compact-counter-display.png'],
  ['retailers/premium-display.png', 'retailers/premium-display.png'],
  ['weekend/shopfront.mjs', 'shopfront.mjs'],
  ['weekend/shopfront.css', 'shopfront.css'],
  ['weekend/index.html', 'index.html'],
  ['weekend/bootstrap.js', 'bootstrap.mjs'],
  ['__responsive-check.html', 'responsive-check.html'],
  ['__listing-check.html', 'listing-check.html'],
  ['__swatch-review.html', 'swatch-review.html'],
  ['weekend/hero-cream-v1.png', 'assets/hero-cream-v1.png'],
  ['weekend/spark-hero.mjs', 'spark-hero.mjs'],
  ['weekend/spark-hero.css', 'spark-hero.css'],
  ['weekend/retail-home.mjs', 'retail-home.mjs'],
  ['weekend/retail-theme.css', 'retail-theme.css'],
  ['weekend/cozy-theme.css', 'cozy-theme.css'],
  ['weekend/listing-assets.mjs', 'listing-assets.mjs'],
  ['weekend/contrast-assets.mjs', 'contrast-assets.mjs'],
  ['weekend/swatch-assets.mjs', 'swatch-assets.mjs'],
  ['weekend/fonts/nunito-sans-latin.woff2', 'assets/fonts/nunito-sans-latin.woff2']
]);
for (const name of ['tree', 'bee', 'number']) {
  overlays.set(`weekend/hero-${name}-cutout-v1.png`, `assets/hero-${name}-cutout-v1.png`);
}
for (const name of ['cottage', 'stone', 'modern']) {
  for (const version of ['v1', 'wide-v2']) {
    overlays.set(`weekend/lifestyle-${name}-${version}.png`, `assets/lifestyle-${name}-${version}.png`);
  }
}
for (const url of [...Object.values(listingImages), ...Object.values(darkListingImages)]) {
  if (url.startsWith('/weekend/listing/')) {
    overlays.set(url.slice(1), 'assets/listing/' + path.basename(url));
  }
}

export const previewCsp = "default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' blob: data:; worker-src 'self' blob:; frame-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'";

// Cloudflare server configuration is not a browser asset or a Vercel function.
export const serverOnlyFiles = new Set(['_worker.js', '_headers', '_redirects', '_routes.json']);
