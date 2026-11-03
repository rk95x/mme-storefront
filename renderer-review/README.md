# Latest renderer candidate

This directory captures the actual served JavaScript, shaders, configuration, geometry dependencies and collector implementation of the existing Turbo 6.3 development candidate. Runtime files are copied byte-for-byte; the snapshot manifest identifies every file. Generated geometry modules are retained because they are runtime dependencies, not screenshots or disposable benchmark output.

## Revision identity

| Item | Value |
| --- | --- |
| Candidate | `0.1.32-mobile-adaptive-candidate`, preview **49** |
| Deployment | `4ab78666-bf3c-4089-94f4-0b71a146db01` |
| Immutable asset origin | `https://4ab78666.mme-direct-acceptance.pages.dev` |
| Historical build ID | `8ee8e4db679525c595f29516eb6283780fe6c3cb29fa18d1f796ec27678cf11b` |
| Last complete remote journey | run 44: passed, with deliberate 4.2-second shadow transport delay |
| Source integration Git HEAD | `e939f9d240be2ec357ad1e77a80ae07c77e5d6fe`; candidate itself was untracked development source |
| Repository base for this handoff | `b13f09361575cd62f67c8027e60b89372818b4e6` |
| Promotion status | **HOLD / experimental / owner acceptance pending** |

The historical build ID was reused across candidate revisions. Identify this snapshot by deployment, commit and per-file SHA-256, not that build ID alone. Some copied historical manifests still say pending or name older hashes; `snapshot-manifest.json` and the evidence described here identify this capture.

The integration worktree has no configured Git remote. Its retained benchmark renderer originates from this private repository (`https://github.com/MME-sales-Uk/isolated-phone-site.git`). This branch brings the newer integration candidate back here for inspection. It does not claim the older `dist/` is the latest candidate.

## Read first

- [Architecture and loading pipeline](ARCHITECTURE.md)
- [Measurements and known limitations](PERFORMANCE.md)
- [Approved constraints, retained experiments and rejected work](VISUAL-CONTRACT.md)
- [Reproduction and configuration](REPRODUCING.md)

## Contents and boundaries

`site/` contains the exact runtime source, bundled dependency versions, shader source, fonts/WASM and static JSON. `snapshot-manifest.json` also lists large binary rendering resources and photographic assets, with their pinned immutable URLs, lengths and hashes. Restore them with the supplied tool; they are not duplicated in this Git commit. About 1.27 GB of these assets are deliberately excluded from Git, including duplicated images and prepared rendering buffers.

No private collector rows, phone invitations, cookies, credentials, account keys, customer uploads, databases, machine credential readers, or publish scripts are included. Evidence is a selected summary of synthetic development experiments and aggregate owner-device timings, not the private record bodies. Raw screenshots and large experimental captures remain in the retained private investigation.

The full site is captured to preserve its dependency closure and fallbacks. This is a renderer review, not a reproducible commerce or manufacturing service. External canonical-provider APIs and private collector bindings are intentionally not connected by the review server.

Protected canonical at capture: deployment `4ab4d299-6a5e-48a2-a103-aba408c54e24`, build `57f64e6b20026dd90c62247a353c2dbfbd164430dad2fedf5050ba5f07353e8c`. The candidate descends from an older integration snapshot. **Do not replace the canonical site wholesale with this directory.** Any eventual integration requires review of logical changes and owner acceptance.
