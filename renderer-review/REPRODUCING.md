# Reproducing and inspecting the snapshot

## Source-only checks (no graphics)

Use Node.js 24 or newer. There are no npm dependencies for these tools; browser dependencies are vendored at their captured versions. No rebuild of the portal is needed.

```sh
git clone -c core.longpaths=true --branch review/3d-renderer-2026-10-27 --single-branch https://github.com/MME-sales-Uk/isolated-phone-site.git
cd isolated-phone-site/renderer-review
npm run verify
npm test
```

`verify` checks every committed runtime byte against SHA-256 and reports missing external assets separately. Tests use small CPU fixtures for adaptive selection, mesh validation, exact photo-geometry reuse and shadow transport. These tests do not claim rendered appearance, actual browser startup or phone acceptance.

## Restore fixed assets

```sh
npm run restore-assets
node tools/verify-snapshot.mjs --all
```

The asset manifest pins preview 49, not the mutable canonical hostname. Downloads are sequential, deduplicated by hash, bounded per request and verified before use. This transfers bytes only; it does not decode images or run graphics. Restored assets are ignored by Git. A complete restore writes about 1.27 GB including duplicated paths; network transfer may be smaller because equal hashes are reused. The original source directory can also supply the same bytes without network:

```sh
node tools/restore-assets.mjs --from /path/to/retained/generated/site
```

No asset can be silently replaced by an approximate regeneration. If the pinned preview has been removed, request the retained matching assets by manifest hash. The snapshot is reproducible from the exact bytes, but the external binary asset origin is a retention dependency; this Git commit alone is not an offline full-asset archive.

## Static inspection on a permitted graphics host

```sh
npm run serve:read-only
```

Open `http://127.0.0.1:8835/weekend/` on that host. The server binds loopback, serves only manifested files and denies mutations/API proxying. It will not send email, orders or private collector records, and it never fakes a SAVED acknowledgement. **Do not run graphics inspection or screenshots on the workshop PC.** The handoff was verified by byte/source/CPU checks only; rendering evidence is from the existing remote runs.

The ordinary isolated candidate route is in `weekend/locked-viewer.js`. `viewer=approved` selects the retained original rollback; `viewer=buffers` selects the scoped Buffer Reuse rollback. Use the normal catalogue → personalisation → editor → Explore in 3D journey, not a direct frame URL. Synthetic reference: Tree of Life, `44 BIRCH MEADOW`, size ID 298, adhesive, Sage/Gold, buff-ashlar. Read actual full-catalogue options; do not reuse the old Bee-only demo navigation.

Some experimental prepared-shadow paths require a **signed QA invitation**, while the general candidate still works without it. A static-only server does not reproduce private collection, canonical-provider POSTs, recovery or commerce, and a test without the prepared-shadow QA gate is not equivalent to the recorded preview 49 experiment. Do not fabricate a ticket or silently bypass the gate for performance claims.

## Full isolated worker/collector configuration

The exact Pages worker is `site/_worker.js`; it imports the supplied startup and development collectors. `config/wrangler.example.jsonc` documents the required Pages asset directory, Node compatibility and a separate `TEST_REPORTS` D1 binding. Its placeholder IDs are intentionally unusable. The review owner must provide a separate environment and a new secret `MME_OWNER_TEST_ACCESS`; do not reuse the canonical database or credentials. There is no deployment command or CI workflow in this handoff.

The development schema is in `config/development-schema.sql`, copied from the current collector. The retained acceptance schema is in `config/acceptance-schema.sql` for code comprehension. The startup development path uses its own tables and idempotent rows. A private invitation is HMAC signed by the operator, with the current build/revision, `kind: startup-qa`, `channel: qa`, purpose `mobile-v032-development`, expiry, UUID run ID and random nonce. The operator must issue it for the isolated environment; none is included here.

`ASSETS` is supplied by Pages. Other bundled worker environment names (`TEST_REPORT_RELEASES`, `MME_RECOVERY_RESEND`, `MME_RECOVERY_TEST_INBOX`) belong to adjacent acceptance/recovery routes; leave recovery and email unset for renderer review. Arch-specific canonical providers are an external dependency and are not made reproducible by including private credentials. The ordinary Tree/Bee/Cat geometry path is contained in the bundled source.

For an authorised complete remote acceptance run, verify prerequisites before allocating a browser: ledger capacity, exclusive slot handback, independent empty browser inventory, exact served file hashes, synthetic wording/configuration and normal navigation. Measure a trusted tap, first complete frame and actual interactive handoff; distinguish new wording, prepared exact input, persistent cache, fresh iframe and retained resume. Check movement, all three metals, held photography, explicit photo return, cleanup and independently retrieved matching receipts. Only the real collector may confirm SAVED.

## Updating the review

This is a frozen source snapshot of preview 49. It must not become a second optimisation workspace or deployment root. Continue development in the existing isolated candidate, then take a new reviewed snapshot if requested. Do not merge this branch wholesale into the canonical portal or change `.openai/hosting.json`, `dist/`, or production. Existing rollback remains intact.
