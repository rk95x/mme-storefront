# Architecture and critical path

## Customer entry and exclusive graphics ownership

`site/weekend/app.js` is the existing catalogue/editor. `browser-stills.js` controls photographic jobs; `locked-viewer.js` opens the normal customer 3D iframe and retains the existing rollback routes. The photograph remains visible while preparation runs. This is the real Explore in 3D path, not the old benchmark-only scene controls.

On a trusted tap, `weekend/startup-check.mjs` records the parent clock and startup checkpoints. `locked-viewer.js` creates a same-origin iframe with the full configuration, expected geometry hash and a fresh job ID. Context-free module/asset loading can overlap photographic drain. Geometry work and WebGL wait for the explicit graphics-admission message. Messages validate origin, source and job ID. Photographic work remains suspended throughout interactive 3D and resumes only on explicit return to photography. Admission and cancellation are bounded; previous geometry-before-admission overlap caused contention and was rejected.

The early download-only shadow transport also waits for graphics admission. It does not render a photograph, decode a shadow or create a GL context. Page hide/disposal aborts pending transport and releases its memory.

## Renderer modules

Paths below are relative to `site/`:

| File | Responsibility |
| --- | --- |
| `mobile-adaptive-v032/driver.mjs` | Entry, phase instrumentation, admission gate, independent downloads, exact config/hash check |
| `mobile-adaptive-v032/catalogue.mjs` | Full catalogue configuration and canonical geometry request |
| `weekend/browser-stills/renderer/geometry-worker.mjs` | Canonical mesh generation and approved validation/reuse path |
| `mobile-adaptive-v032/mesh-validation-fast.mjs` | Exact numeric live-mesh validation with retained validator fallback |
| `mobile-adaptive-v032/still-app.js` | Approved scene, materials, environment, 480-sample shadows, reflection setup and initial frame |
| `mobile-adaptive-v032/live-adapter.js`, `live-driver.js` | Interactive rendering, motion, finish switching and disposal |
| `mobile-adaptive-v032/resources.mjs`, `environment-client.mjs` | Fixed-resource loading, verification, lossless decoding and worker preparation |
| `mobile-adaptive-v032/prepared-model*.mjs`, `model-packet.mjs` | Full-config keyed prepared mesh packet lookup and validation |
| `mobile-adaptive-v032/exact-shadow-cache.mjs`, `prepared-shadow*.mjs` | Exact shadow resource lookup, dependency/hash/capability verification and fallback |
| `mobile-adaptive-v032/closed-backing-proof.mjs`, `shadow-envelope*.mjs` | Experimental physical-envelope shadow reuse after actual current mesh proof |
| `mobile-adaptive-v032/shadow-transport-prefetch.mjs` | Early compressed-byte download, deduplication, length check, bounded timeout and abort |
| `mobile-adaptive-v032/adaptive-policy.mjs`, `gpu-product.mjs` | Capability/config qualification, completed-frame mode comparison and fallback |
| `mobile-adaptive-v032/telemetry.mjs` | Stage spans, completed frame timing and selection history |

Three.js and its loaders/shaders are vendored under `turbo-customer-6.3.0/approved-gold-review-v1/warm-gold-v1/engine/site/viewer/vendor/`. Other compiled canonical core dependencies remain in the captured `core/` directories. The import map and relative imports pin the exact shipped copies; no `latest` CDN dependency is required. Shader modifications are also in `still-app.js` and the retained renderer modules. Consult the per-file manifest for identity rather than substituting a newer Three.js release.

## Startup sequence and overlap

1. Trusted customer tap; keep photograph visible and request photographic suspension.
2. Load module graph and independent CPU/network resources while existing photography drains.
3. Graphics admission permits canonical model work and scene GL allocation. Reuse a matching worker-owned photographic mesh only after the full digest/configuration/validation checks pass.
4. Load/verify/decode fixed environment and plate/wall resources. Asset spans overlap; their durations must not be summed as a sequential total.
5. Resolve an exact prepared shadow or the narrowly qualified experimental envelope. If proof, hash, capabilities or transport fail, retain the original approved 480-sample path; no inaccurate temporary shadow is shown.
6. Prepare reflections and locked finishes, render the first complete native frame, downsample through the original Canvas2D path, then hand control to the visible interactive viewer.
7. Measure completed movement frames and retain/revert an eligible optimisation. Return/dispose closes or suspends the viewer according to the established path, then explicitly releases the photographic gate.

The 480 shadow passes are the retained approved multi-sample lighting integration, not 480 separate customer images. Changing the sample count or shadow appearance is outside this work. Exact precomputation moves that cost off the first-frame path when its full key matches. Broad reuse is not assumed from wording alone.

## Adaptive optimisation

Buffer Reuse starts as the general default. GPU compositing and Combined (`gpu-reuse`) remain available only after the existing exact Bee configuration/hash gate plus WebGL2, texture-size and floating-colour capability checks. Natural completed movement frames determine whether an eligible GPU mode is materially faster; hysteresis avoids pointless switching. GPU stalls fail back to reuse, then original baseline or photography. There is no phone-model switch. This is not proof of optimal selection on every phone, nor qualification of fixed Bee geometry for arbitrary personalisation.

## Recording and security

`weekend/startup-check.mjs` instruments the normal button only when a private scoped QA invitation is present. Immutable checkpoint payloads are persisted to a local outbox before transmission. A matching collector receipt is required before the UI says SAVED. Reload/network failure retries the same attempt/checkpoint identity.

`startup-collector.mjs` verifies signed QA scope and request origin; `development-collector.mjs` stores development rows separately from participant/canonical acceptance. Unique session keys make retries idempotent; conflicting content is rejected. Owner retrieval is authenticated and paginated. Development artificial record/hour/day counters were removed under owner instruction; participant limits and security were not changed. Actual storage/provider/compute capacity still applies.

The snapshot contains these implementations and schema, not the signing keys, tickets, IP hashes or collected bodies. `mobile-review.mjs` still contains an older opt-in manual review panel; it is not the current automatic normal-button acceptance flow. No new developer should mistake that panel or the standalone scene's old benchmark controls for the required customer journey.
