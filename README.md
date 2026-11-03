# MME storefront

A warm, shop-first house-sign storefront with category browsing, wording filters,
product colour previews and a personalisation journey into the existing 3D renderer.

## Run locally

Use Node.js 24 or newer. No npm dependencies or build step are required.

```sh
git clone https://github.com/rk95x/mme-storefront.git
cd mme-storefront
node renderer-review/tools/restore-assets.mjs
npm run check
npm run dev
```

Open http://127.0.0.1:8835/weekend/. Restoring the pinned renderer assets is a
one-time download for a fresh clone; these large files and the download cache are
excluded from Git. The asset manifest verifies their exact hashes. See
[storefront-preview/README.md](storefront-preview/README.md) for the homepage
features and [renderer reproduction instructions](renderer-review/REPRODUCING.md)
for asset restoration details and renderer checks.

The server runs locally and does not connect checkout, order processing or email.

## Deploy on Vercel

Import this repository with the repository root as the Root Directory. The included
`vercel.json` selects the Other framework preset, runs `npm run build` and publishes
`storefront-build`. The domain root redirects to `/weekend/`.

The build exports the same transformed app and presentation assets as the local
server. It automatically downloads missing renderer binaries from the immutable
snapshot origin, verifies their hashes, and includes them in the static output.
The first build therefore takes longer than later cached builds. If the pinned
origin is unavailable, the build fails rather than publishing incomplete assets.
Cloudflare server files and local QA pages are excluded from the output. This
deployment supports browsing and previews; checkout, email and private APIs are
not connected.

Run `npm run check:build` after building to verify exported assets and the
storefront transformations before deployment.

## Retained renderer review

The following notes describe the original frozen renderer handoff, retained as
the base for the storefront preview.

Local shop-first homepage preview: run `npm run dev` at this repository root, then open
`http://127.0.0.1:8835/weekend/`. See [storefront-preview/](storefront-preview/README.md).
The presentation overlay preserves the frozen renderer snapshot below and does not deploy anything.

**The current candidate is in [`renderer-review/`](renderer-review/README.md), not the historical `dist/` directory.**

Review branch: `review/3d-renderer-2026-10-27`. Latest captured candidate: preview 49, deployment `4ab78666-bf3c-4089-94f4-0b71a146db01`.

This is a source and evidence handoff, not a release. Nothing in this branch is approved for deployment, merging into the canonical portal, or manufacturing. The five-second physical-phone startup target has **not** been achieved.

The existing repository's `dist/`, `hold/` and hosting configuration are unchanged. This branch adds a separate review directory only; it is not a competing runtime build. No deployment workflow is added.
