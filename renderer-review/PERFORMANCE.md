# Evidence and outstanding performance work

**Target: at most 5 seconds from the actual customer tapping Explore in 3D to a complete, genuinely interactive approved-quality sign on target physical phones. Not achieved.**

All timings below are seconds. Remote measurements use Cloudflare Chromium/SwiftShader. They are useful for regressions and stage comparisons, not phone performance acceptance. Different runs also have host variability; the total difference between runs is not a controlled causal estimate of a code change.

## Latest physical calibration versus matched remote version

Both measurements used preview **47** (`b44a3c4f-d1c3-4817-af7e-4a8dc2a3f37d`), Tree of Life, synthetic wording `44 BIRCH MEADOW`, size ID 298 (300 mm UI), ADHESIVE, Sage/Gold, buff-ashlar. Geometry SHA: `14E9315FCF9CB022750D5D9ED58834300B839B973BF72A2E96FFBAB0F626C801`.

| Non-overlapping phase | Owner-declared S24 Ultra | SwiftShader run 40 |
| --- | ---: | ---: |
| Tap to shadow phase: model/assets/scene | 27.574 | 6.386 |
| Shadow phase to reflection start | 14.765 | 1.085 |
| Reflections and finishes | 0.152 | 0.183 |
| First live render | 0.885 | 6.064 |
| Final interactive handoff | 0.087 | 0.033 |
| **Tap to interactive** | **43.463** | **13.750** |

The first phone attempt was cancelled after 20.453 seconds. It may have warmed geometry or assets, so **43.463 is the first completed retry, not an established clean cold start**. Retained-viewer resumptions were 0.1305 and 0.1288 seconds; those are not fresh customer first openings. The device was owner-declared; browser reported Chrome 156. Hardware/GPU attestation and per-resource network timings were unavailable. No runtime error was recorded in the completed attempt, and no crash was proven.

Phone subspans include overlapping PMREM load/verify/decode waits of 19.579 and 19.471 seconds, wall loading 15.078 seconds and plate loading 11.651 seconds. These are not pure CPU decode times; gzip decoding was only roughly 116/198 ms and delta decoding 26–29 ms. Geometry await was 20.9 ms after the earlier cancelled attempt. Do not add these overlapping spans.

A prepared-shadow miss led to a 10.630-second original-source load. The envelope load measured 3003.9 ms against a three-second reader timeout, strongly indicating transport timeout, but the exact rejection warning was not uploaded. Optimisation-mode fallback count was zero; that does **not** mean shadow fallback was absent. Phone GPU shadow completion was about 636 ms and readback 26 ms. Its first-frame product draw was about 329 ms, while the remote Canvas downsample/GPU drain alone was 3.350 seconds. Software rendering and real hardware therefore have very different dominant costs; there is no valid universal conversion factor.

## Remote progression and cache conditions

| Revision / experiment | Journey and result | Limitation |
| --- | --- | --- |
| Historical exact-shadow preparation | Owner-recorded progression: shadow 93.93 → 1.48; first complete frame 113.49 → 27.26 | Historical milestones, not latest tap timings or phone results |
| Prepared exact fixtures, run 27/28 | Tree 12.264; Cat 11.757. First-frame preparation 6.963 / 6.218 | Exact prepared example resources; not arbitrary new wording coverage |
| Preview 47, new Tree run 40 | **13.750**; model await 2.428; shadow begin 0.960; first live render 6.064 | S24 comparison reference |
| Preview 47, run 41 | 14.892 first opening; 11.886 after full colour/movement sequence | Cached sequence differs from immediate resume |
| Preview 47, run 42 | 17.474 first opening; 0.272 immediate retained resume | Retained iframe is not a cold start |
| Preview 48, new Tree run 43 | **9.715**; model await 1.942; shadow begin 0.629; first live render 4.531 | New exact mesh validation; total gain is not wholly attributable to validation |
| **Preview 49, run 44 — captured source** | **17.890** with deliberately injected **4.2-second shadow delivery delay**; early download 4.775; shadow begin 0.627; no original-source fallback | Fault-injection proof, not unthrottled performance or a physical-phone result |

Route interception in the remote harness disables ordinary HTTP cache; persistent geometry/shadow caches and retained iframe state must still be described separately. Fresh wording, exact prepared model, fresh iframe, cleared persistent cache and retained resume are different conditions.

## What is retained in preview 49

- Early compressed-shadow download after photographic admission avoids starting that transfer at the last blocking stage. Run 44 proved the prepared path survives delayed delivery in the tested overlap window. The transport has a 30-second bound, but the existing reader still has a three-second consumption wait; this is not a universal slow-network fix. Full geometry/capability/hash validation remains mandatory.
- Exact numeric live-mesh validation produced identical results on paired new Tree and Cat models: **536.5 → 175.1 ms** and **383 → 143.1 ms**. It changes no geometry. Full normal journey passed in preview 48.
- Full-config photographic geometry reuse, lossless prepared resources, bounded asynchronous GPU completion, context-free preparation overlap and narrowly qualified shadow-envelope reuse remain in the candidate. See the visual contract for scope and rejection evidence.

Latest full remote journey verified movement, three metal colours, held photographic work, explicit photographic return, iframe disposal and independent collector retrieval. Finished-image comparison against the retained reference had maximum one 8-bit channel level difference and no pixels over two levels. That is limited meaningful-appearance evidence, not universal pixel identity or physical-phone acceptance.

## Next bottlenecks and limitations

The S24 evidence shifts priority toward fixed-resource transfer scheduling and prepared-shadow fallback rather than assuming its GPU needs the same fixes as SwiftShader. Gloss/diffuse compressed PMREM totals about 16.23 MB; the prepared shadow is about 3.72 MB. Preserve the decoded data exactly while investigating earlier independent delivery, lossless encoding, reuse and cache behaviour. Keep the visible photograph responsive and graphics ownership exclusive.

Arbitrary new customer wording is supported only where the actual model proves the qualified closed-backing envelope, or where an exact prepared resource exists. Other shapes, fixings and sizes can still pay the original 480-sample cost. General automatic precomputation for every catalogue configuration is unfinished. Wider target-phone acceptance (A24, iPhone 12, iPhone 17) is pending; preview 49 has not been retested on the S24. No five-second success is claimed.

The original historical browser-process crash cause remains unproven. Do not infer OOM or claim that crash investigation was resolved. Raw failed runs and their original evidence are retained privately rather than rewritten as passes.

Evidence in `evidence/` is deliberately selected and redacted by inclusion. It preserves phase values, comparison metrics, scope and known limits without the owner's raw private receipts or invitation.
