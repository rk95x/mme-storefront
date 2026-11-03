# Local shop-first homepage

Run `npm run dev` from the repository root, then open http://127.0.0.1:8835/weekend/.
No additional dependencies or build step are required. Use `npm run check` for integration checks.

For Vercel, `npm run build` creates `storefront-build/` with the same storefront
transformations applied ahead of time. `routes.mjs` shares the asset mapping with
the local server. Missing snapshot assets are restored from the pinned origin and
SHA-256 verified during the build. `node storefront-preview/build.mjs --offline`
requires every resource to be available locally or in the ignored asset cache.
See the repository README and `vercel.json` for the hosting settings.

This local presentation overlay serves the captured renderer assets from `renderer-review/site`
without changing the frozen snapshot, its manifest or hosting settings. It adds browsing, wording filters,
categories and sorting before the existing personalisation/editor flow. The chosen product is
retained in the session journey; preview preparation is scoped to that product. Existing wording
compatibility, geometry validation and preview acceptance checks remain in place.

Prices are the snapshot's £39.99 test price, with non-purchasable products labelled as design
previews. Backend APIs, checkout, saved-design email and private diagnostics are not connected.
No publishing or production changes are performed.

The homepage uses locally hosted Nunito Sans, circular category navigation and a
three-scene lifestyle carousel. The carousel advances every seven seconds while in
view, pauses on hover/focus and when the page is hidden, and provides pause/play,
previous/next and slide controls. Reduced-motion preference disables automatic
playback. Featured-sign buttons carry the selected product into personalisation.
Carousel timers and observers are disposed when leaving the homepage.

The category circles and compact wording filters work together with the existing
product catalogue. Search remains removed. Layout-only wording examples are clearly
labelled as mock-ups; original geometry and personalisation compatibility remain authoritative.

Lifestyle scenes are generated marketing mock-ups of the supplied signs, saved as
`assets/lifestyle-cottage-v1.png`, `assets/lifestyle-stone-v1.png` and
`assets/lifestyle-modern-v1.png`. Their full prompts and paths are in
`assets/lifestyle.prompts.json`. Nunito Sans is provided under the included
`assets/fonts/Nunito-Sans-OFL.txt` license. The earlier cutout assets and their prompts
are retained in `assets/`. Original product, geometry and editor assets are retained.

The warm presentation palette is in `cozy-theme.css`: ivory pages, cream product
stages, cocoa type and terracotta actions. All 35 listing designs now use transparent
marketing cutouts over a CSS cream background; the compact wording mock-ups use the
same background. Sage/gold chosen-design photos also reuse the cutouts. Other finish
photos and the renderer continue to use the original catalogue assets.

The 32 additional cutouts were edited using built-in image_gen and saved in
`assets/listing/`. Full prompts, source references and saved paths are recorded in
`assets/listing.prompts.json`; the other three reuse the earlier hero cutouts.
`listing-assets.mjs` maps catalogue IDs to the local assets. Image backgrounds can
now be changed with `--cozy-image`, without recolouring the signs themselves.

The Modern & minimal category circle uses the Monolith Square House Name cutout,
which belongs to that collection. A compact three-step strip introduces browsing,
personalisation and previewing; the collection introduction uses clearer, shorter
copy and a stronger heading. Supporting strip copy is hidden at phone widths.

The collection mixes 21 Sage/Mirror Gold and 14 Anthracite/Mirror Silver marketing
images, using the existing catalogue finishes. `contrast-assets.mjs` selects the
featured finish by product ID. Cards, category circles, the chosen design and the
starting-finish radio choice stay consistent. Changing the radio choice replaces
the image and its source metadata together.

The hero uses wider entrance scenes (`assets/lifestyle-*-wide-v2.png`) and a small
"See in 3D" badge with a cube icon drawn in SVG/CSS. It opens the featured sign's
personalisation journey so shoppers can add their details before the 3D preview.
The stone scene shows Tree
of Life in Anthracite/Mirror Silver; its featured-product action keeps that finish.
All 17 new images were made using built-in image_gen. The full prompts, original
references and saved asset paths are in `assets/contrast-and-home.prompts.json`.

Each product card has two labelled colour swatches above Make it yours. They change
the photo in place and retain the selected finish through sorting, filters and
personalisation within the current tab. Keyboard focus stays on the swatch while
the new photo loads; rapid changes cannot replace a newer choice with an older
image. Wording mock-ups also reflect the selected finish. Phone swatches have
44-pixel touch targets. Initial featured colours still use the original mix.

Both finishes now have cream-background cutouts for every design. The 21 additional
Anthracite/Mirror Silver cutouts are mapped in `swatch-assets.mjs`; their built-in
image_gen prompts, source references and saved paths are in
`assets/swatch-finishes.prompts.json`.

