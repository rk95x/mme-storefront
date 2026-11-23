import path from 'node:path';
import fs from 'node:fs';
import {listingImages} from './listing-assets.mjs';
import {darkListingImages} from './contrast-assets.mjs';
export {productDocuments} from './product-documents.mjs';

export const productRenderer = JSON.parse(fs.readFileSync(new URL('./product-renderer/manifest.json',import.meta.url),'utf8'));
export const rendererRoutes = new Map(Object.entries(productRenderer.routes).map(([url,row])=>[url.slice(1),row]));

// Shared by the local server and static export so they serve the same storefront.
export const overlays = new Map([
  ['weekend/shopfront.mjs', 'shopfront.mjs'],
  ['weekend/shopfront.css', 'shopfront.css'],
  ['weekend/product-page.mjs', 'product-page.mjs'],
  ['weekend/product-page.css', 'product-page.css'],
  ['weekend/product-gallery.mjs', 'product-gallery.mjs'],
  ['weekend/product-copy.mjs', 'product-copy.mjs'],
  ['weekend/product-content.css', 'product-content.css'],
  ['weekend/product-guides.mjs', 'product-guides.mjs'],
  ['weekend/product-guides.css', 'product-guides.css'],
  ['weekend/customer-info.mjs', 'customer-info.mjs'],
  ['weekend/product-overview.mjs', 'product-overview.mjs'],
  ['weekend/store-header.mjs', 'store-header.mjs'],
  ['weekend/store-header.css', 'store-header.css'],
  ['weekend/preview-basket.mjs', 'preview-basket.mjs'],
  ['weekend/browse-state.mjs', 'browse-state.mjs'],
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
