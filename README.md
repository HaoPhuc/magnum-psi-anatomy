# Magnum-PSI · Interactive anatomy

Open [index.html](index.html) in a browser with WebGL enabled. The local files include the model, Three.js r160, Archivo and Red Hat Mono. For a single standalone page, open **Magnum-PSI.html** after packing. The model, records, themes and keyboard controls work offline. Published references need internet access.

**Reference only.** This schematic represents the superconducting experiment described in 2018–2019 at DIFFER, Eindhoven, the Netherlands. It is for identification and teaching. It cannot establish as-built dimensions, tolerances, operating limits, installation steps or maintenance procedures.

## Explore the experiment

- Choose **Beam path** to see how plasma travels from the arc source on the right, through two openings, to the target on the left. **Run guide** explains four stages with linked component pictures and sources. Use **Home** to return to the whole machine and **Cutaway** to close the section.
- Select a part on the model or search under **Components**. The part record links to its neighbours and explains which features are schematic. Double-click a piece to inspect it. Cycle through the five winding packs for their individual layer and turn counts.
- **Outer vessel** hides the magnet cryostat. This leaves the separate experimental vacuum vessel in place. **Cutaway** opens the enclosing layers along the axis. **Explode** separates the assemblies and extinguishes the plasma.
- Open **Install** to compare the 16 example windows and the sample holder. Check the interfaces to include in a kit, open any row to see its drawing assumptions, and use **Show in the 3D view** to inspect that piece. The CSV and print pack use the checked rows. Each example window contributes 12 drawn bolts. No stock or torque is inferred.
- **Take apart** moves sub-parts on their own axes. Use the small arrows beside All to step through the sequence. The example window stays with its carrier.
- Hover over a sub-part in inspection for a preview. Click it or choose a row under **Made of** to keep its sheet. Drag the title to detach a sheet, resize it at the bottom right and use **Tidy** to return it. Use × to dismiss it.
- **Lawson** shows where other machines stand on the way to fusion power. Magnum-PSI has no point there, and the page says why.
- **Documentation** downloads the [two-page PDF guide](docs/user-guide.pdf). **Sources** includes the scope, references, omissions and complete HTML study tables.
- Choose Colour, Greyscale, Blueprint or Hologram in the cube menu. **Copy link** preserves the active view. Local file links require the same path. Serve this directory on a static host to share web links.
- On phones, hold a finger still for a 3× magnifier. During inspection tap **…** for secondary controls and the drawer arrow for the kept sheet. Scroll down for the record and tap **Diagram** to return. Optional voice uses the browser speech service, which may process audio remotely. Optional hand input loads MediaPipe on demand and uses the camera. Neither is required.

| Action | Input |
| --- | --- |
| Orbit, pan, zoom | Drag, Shift-drag or right-drag, wheel or pinch |
| Keyboard camera | Arrows, Shift with arrows, + and − |
| Home, view presets | 0, or 1 to 4 for oblique, front, right and top |
| Search and inspect | / and I |
| Cutaway, outer vessel, plasma in cutaway | C, H, P |
| Explode, adjust spread | E, [ and ] |
| Cycle pieces, toggle ghost | Comma and period, G |
| Take apart | T |
| Show sheets, tidy, zoom to a sub-part | S, L, Z |
| Step back, return to previous connected part | Esc, Backspace |

## Evidence

14 component families, 39 pieces. The model uses centimetres with Z up and +X towards the source. Azimuth runs from +Y towards +Z. This is a drawing convention. Physical part numbers and survey coordinates are unknown.

| Source | Scope |
| --- | --- |
| [S1 · DIFFER facility](https://www.differ.nl/facilities/magnum-psi) | Purpose, target exchange and analysis, rail systems |
| [S2 · Magnet engineering paper](https://www.differ.nl/sites/default/files/attachments/biblio/2018_67679.pdf#page=2) | Figures 1 and 3, tables I and III. Solenoids, warm bore, access planes and magnet envelope |
| [S3 · Superconducting experiment](https://www.differ.nl/sites/default/files/attachments/biblio/2019_69439.pdf#page=3) | Three differentially pumped chambers, source, beam dump, skimmers and target options |
| [S4 · Overview drawing](https://www.differ.nl/sites/default/files/images/research/ffi/MAGNUM18m.jpg) | Relative layout of transfer and pump systems |
| [S5 · Early hydrogen image](https://www.differ.nl/sites/default/files/documents/about/AP/DIFFER%20annual%20report%202011.pdf#page=39) | Historical colour reference only |
| [S6 · Lawson data](https://arxiv.org/abs/2505.03834) | Table II. Comparison machines on the Lawson chart |

Outer runs are shortened. The pump ducts stop before the remote pumps. Hidden cryogenic layers, full plant services and most diagnostics are omitted. The axial beam glow is illustrative and enlarged for visibility. No discharge is simulated. The data ledger separates published figures from assumed shapes, calculated quantities and missing values. The large-target mass figures in S2 and S3 differ. Neither is taken as a working limit.

## Maintain and verify

The [skill comparison](SKILL-GAPS.md) separates the assisted interface work from device evidence and describes a future test without prior devices. No other machine checkout is required to build or run this site.

- `data.js` contains the evidence ledger, components, connections, part sheets and glossary.
- `machine.js` constructs the mesh geometry and defines movement. `index.html` owns the camera, rendering, controls and `window.__app`.
- `workspace.css` and `magnum.css` style the workbench. `fonts.css` embeds fonts with their OFL licences. `vendor/LICENSE.txt` covers Three.js.
- `checks/` contains the browser driver, data validator, geometry checks, test scenarios and offline packer.

Use Node 18 or newer, PowerShell 7 and an installed Chrome, Chromium or Edge. No npm dependencies are required. Run the suites sequentially without editing the sources during a run.

```powershell
New-Item -ItemType Directory -Force out
node checks/check-data.mjs data.js --cite-file index.html --cite-file data.js --release
node checks/geometry.mjs
node checks/check.mjs . checks/smoke.json out/smoke
node checks/check.mjs . checks/parity.json out/parity
node checks/gate/matrix.mjs --themes lab,greyscale,blueprint,dark --states "home;cut:A.setMode('cut');inspect:A.inspect('coils');port:A.inspect('ports');apart:A.setApart(true);step:A.setStep(2);sheet:A.keep('12 bolts');reset:A.endInspect(),A.select(null),A.setMode('full')" --links "#part=coils&piece=centre&sheets=winding-pack;#part=ports&piece=target-180&apart=1&step=2&sheets=12-bolts;#hide=cryostat&cut=1&theme=dark" > out/gate.json
node checks/check.mjs . out/gate.json out/gate
node checks/pack.mjs
node checks/check.mjs . checks/offline.json out/offline
node checks/check.mjs . checks/study.json out/study
node checks/check.mjs . checks/views.json out/views
```

The tracked PDF is included in the packed page. To update its illustrations after a UI change, run the views suite first, then run `python checks/guide.py` with ReportLab installed, review both pages and repack. The site itself needs no Python installation.

<!-- fusion-anatomy-machines:start -->
## All Fusion Anatomy machines

This repository is one machine in the [Fusion Anatomy Hub](https://github.com/HaoPhuc/fusion-anatomy-hub). Shared viewer code lives in [fusion-anatomy-frame](https://github.com/HaoPhuc/fusion-anatomy-frame), and the build skill is [fusion-machine-anatomy](https://github.com/HaoPhuc/fusion-machine-anatomy).

- [C-2W](https://github.com/HaoPhuc/c-2w-anatomy)
- [DIII-D](https://github.com/HaoPhuc/diii-d-anatomy)
- [EU-DEMO](https://github.com/HaoPhuc/eu-demo-anatomy)
- [FuZE](https://github.com/HaoPhuc/fuze-anatomy)
- [GDT](https://github.com/HaoPhuc/gdt-anatomy)
- [ITER](https://github.com/HaoPhuc/iter-anatomy)
- [JET](https://github.com/HaoPhuc/jet-anatomy)
- [JT-60SA](https://github.com/HaoPhuc/jt-60sa-anatomy)
- [LHD](https://github.com/HaoPhuc/lhd-anatomy)
- **[Magnum-PSI](https://github.com/HaoPhuc/magnum-psi-anatomy) (this repository)**
- [MAST Upgrade](https://github.com/HaoPhuc/mast-u-anatomy)
- [MinimaK SPM1](https://github.com/HaoPhuc/minimak-spm1-anatomy)
- [NIF](https://github.com/HaoPhuc/nif-anatomy)
- [OMEGA](https://github.com/HaoPhuc/omega-anatomy)
- [Polaris](https://github.com/HaoPhuc/polaris-anatomy)
- [RFX-mod](https://github.com/HaoPhuc/rfx-mod-anatomy)
- [SPARC](https://github.com/HaoPhuc/sparc-anatomy)
- [SSPX](https://github.com/HaoPhuc/sspx-anatomy)
- [STEP](https://github.com/HaoPhuc/step-anatomy)
- [Wendelstein 7-X](https://github.com/HaoPhuc/wendelstein-7x-anatomy)
- [WEST](https://github.com/HaoPhuc/west-tokamak-anatomy)
- [Z Machine](https://github.com/HaoPhuc/z-machine-anatomy)
- [ZETA](https://github.com/HaoPhuc/zeta-anatomy)

<!-- fusion-anatomy-machines:end -->
