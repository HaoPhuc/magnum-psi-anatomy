# Magnum-PSI anatomy

Read [README.md](README.md) for the controls, evidence, file layout and exact test commands. [PLAN-1.md](PLAN-1.md) records the first study model.

## Project rules

- This study reference depicts the DIFFER superconducting configuration documented in 2018 and 2019. Keep the indication “Reference only” on the viewer, individual sheets and download.
- Keep owner material under ignored `private/`. Only use public or explicitly permitted values. Do not copy numbers from mock-ups or unverified descriptions.
- Every specification, connection and sub-part row needs an evidence tag. Preserve unknowns as null with `awaiting`. Keep drawing choices marked `assumed` and show arithmetic for `derived`. Check the linked page before using a published S-number. The release checker rejects `verify`.
- The magnet cryostat is the enclosure for H. Keep the plasma vacuum vessel independent. A cutaway must still work when the shell is selected. Keep the beam on X, source to the right in front view, and Z vertical. Maintain all four themes.
- Preserve the local file workflow, pinned Three.js licence, embedded fonts, public test API and hash links. Keep camera and microphone inputs optional.
- Before editing, inspect current files and git status. Check upstream and pull requests when available. Never discard concurrent edits. Commit, push, create a pull request or merge only when asked. Keep test captures and reference downloads under ignored `out/`.
- Use the README checks sequentially on an unchanged tree. Repack the standalone HTML after source changes. The screenshot scenarios in `checks/views.json` use the packed file. Inspect settled screenshots before sharing them.

## Handoff

2026-12-21 · Initial study model for the empty repository. Public reference geometry and schematic hardware are separate in the ledger. Verify against approved drawings before claiming any as-built fit. See the plan for remaining data gaps.
