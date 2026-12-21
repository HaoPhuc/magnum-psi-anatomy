# What the skill could reproduce without MinimaK

## Scope of this comparison

I compared the first Magnum-PSI build (`4e9787b`) with the local MinimaK interface (`c02b78b`). I opened the MinimaK site at desktop and phone sizes, inspected how it moves controls between layouts, and adapted its inspection and Install markup and its kit, CSV and print logic. Only the Magnum-PSI repository was edited.

**This was a retrospective comparison.** The first build already used a viewer bundled with the skill that contained a WEST example. I had also seen the MinimaK header and the skill's guidance about that workspace. The initial result cannot measure performance in isolation. I cannot assign a percentage to what the skill would have got right without those inputs.

The useful evidence is where the first build diverged even with that guidance. A screenshot of the landing page would miss most of the differences.

## What I could not reliably infer

| Interaction | What the first build did | What I learned from MinimaK and applied here |
| --- | --- | --- |
| Choose Install | Opened a dialog containing two example components. | Install occupies the study area, preserves the top bar and keeps the selected kit separate from the joint being read. Print includes the summary and one sheet for each checked joint. |
| Count a kit | Offered no selection or totals. | Count each selected interface once, regardless of the number of meshes. Keep drawn quantities, confirmed stock and missing information separate on screen, on paper and in CSV. |
| Inspect a repeated component | Used a custom bar and displayed the piece name in the counter. | Put the piece name and basis on the left, its position in the counter, camera tools on the right, and separation, visibility, sharing and Done below. Place the step explanation below the bar. |
| Read a record | Displayed a long sequence of fields with sheets inserted near the title. | Keep identity, actions, section navigation and key figures at the top. Link to the adjacent components and sub-parts. Give the sheet its own space. |
| Keep two sheets | Inserted both sheets into the inspector. | Keep the record readable. Reserve room beside the model, reframe it and connect a sheet to a visible surface after movement stops. Allow drag, fold, resize, tidy, zoom and close. |
| Inspect on a phone | Compressed desktop controls above a scrolling record. | Use one compact row, move secondary actions to More, switch the counter to steps when separated, and present kept sheets in a pull-up drawer. A long touch opens a 3× magnifier. |
| Search and learn | Matched component text and supplied a short action list. | Search piece names and sheet rows. A specific match opens its piece or sheet. The four-stage Run guide uses source links and clickable component pictures. |
| Read help or download documentation | Opened modal help and provided HTML data tables. | Use the inspector for settings, controls and sources. Provide three text sizes and a printable PDF guide. Keep the study tables as a separate download. |

These are design and interaction decisions. A list of features such as “inspect”, “sheets” and “export” leaves each of these choices open. An independent implementation could be usable and still behave differently.

## What requires evidence about Magnum-PSI

The interface provides no evidence about the experimental device. The [ledger](data.js) and [geometry](machine.js) stayed unchanged during this comparison. The [source map](README.md#evidence) records the DIFFER material behind the drawing. The magnet publication provides the winding layout, clear bore and access planes. The experiment publication describes the source, vacuum stages and target. The side view follows a linear beam. A toroidal layout, field direction, flange family or disassembly order from another machine would introduce errors.

The model has 16 radial passages. Each drawn example has 12 bolts, so selecting all 16 gives **16 × 12 = 192 drawn bolts**. The identical windows, fasteners, angles and sample interface are illustrative. This is a check on the model's arithmetic. It says nothing about installed bolt count or procurement. The 17 selectable interfaces are those 16 examples plus one sample-holder example.

Ten ledger entries remain unknown, including the actual window kit, seal specification, bolt torque and target interface. Further evidence would have to come from approved drawings, records or measurements. The [open data list](PLAN-1.md#open-data) enumerates the gaps. The display also shortens the outer runs and uses a visual representation of the beam.

## Limits of the match

The main Study, inspection and Install workflows now follow the same layout. The model retains its own renderer, camera framing, linear beam view, independent cryostat and plasma controls, generated thumbnails and evidence labels. The optional voice and camera controls use the existing Magnum-PSI implementation. The MinimaK-specific assistant, full voice and hand vocabulary, optical-table logic, toroidal callouts and specialist joint sequences were outside this transfer. I did not compare every interaction or establish pixel identity in every browser.

## Repeatable checks

In the 1440 × 900 reference capture, the top bar is 64 pixels high. The inspector begins at x = 1040 and occupies 400 pixels. The status bar uses the bottom 42 pixels. In the 390 × 844 phone capture the diagram sits between the two-row header and the record. The [packed-site scenarios](checks/study.json) check these boundaries, sheet dragging and docking, the touch magnifier, the mobile drawer, the embedded guide and a printed kit. They need no saved reference pictures.

The [workspace checks](checks/workspace.js) exercise the four appearances, PDF download, filters, selected interfaces, quantities, CSV, print contents, return to 3D and sheet search. The [study checks](checks/smoke.js) use the pick buffer to verify that the leader ends on a real bolt. The [geometry checks](checks/geometry.mjs) test the beam path and bolt paths independently of the appearance. Run the [verification commands](README.md#maintain-and-verify) with no MinimaK repository present.

A useful negative test is to change an illustrative bolt count in a synthetic fixture. Only the affected drawing, per-interface rows and selected totals should change. The number of windows, the evidence basis and the missing torque value must stay the same. A screenshot cannot test this.

### What the checks caught in this revision

- The first floating leader could land on the previous frame after the camera moved. Reading the picking buffer after the next draw fixed the misplaced endpoint. The test checks the actual sub-part at the endpoint.
- Adjacent arrow controls overlapped by a pixel in the compact layout. Removing their negative margin kept the controls separate.
- The Blueprint and Hologram styles reduced sheet text to 11 or 11.5 pixels. The 20 affected desktop, tablet and phone scenarios passed again with a 12-pixel minimum.
- The generated A4 pack for one window contained two pages, one summary and one joint sheet. Visual inspection caught a dark print margin that a page count alone missed. The print style now uses a white page.

The browser checks used headless Chromium and emulated touch. They establish behaviour in those conditions. I did not activate a physical microphone or camera, measure the real apparatus or compare every rendered pixel. Contrast checks cannot measure all text over gradients or the 3D scene.

## How to test the next device independently

1. **Freeze the inputs.** Record the skill version, a list of permitted target-device sources and an empty output directory. Exclude sibling repositories, existing device pages, device-specific examples and cached screenshots. Keep a log of files actually read and URLs used.
2. **Separate two tests.** For a test of the written instructions alone, provide only the instructions, generic dependencies and target evidence. For a test of a reusable viewer, include a versioned, device-neutral shell with a synthetic fixture. Report which test was run.
3. **Define the shell before generation.** Specify the DOM, styles, icons, tool placement, breakpoints, keyboard commands, hash format, sheet behaviour and print/export rules. Define separate inputs for axes, pieces, enclosure groups, cut surfaces, joints, evidence and unknowns. Keep all machine names and geometry out of the shell. A shared implementation makes appearance repeatable.
4. **Freeze the result before comparison.** Save the source revision, packed file, evidence ledger and screenshots. Only then let a separate evaluator see the reference. Record subsequent changes as assisted revisions.
5. **Score two outcomes separately.** For interface fidelity, test equal viewport sizes, themes and actions. Compare positions, focus, occlusion, links, export contents and print pages. Mask only device-specific content. For machine fidelity, trace every value to a source, verify counts, axis directions, actual clearances and line of sight, and reject invented data. Report unverified items explicitly.
6. **Keep the tests portable.** Exercise the same sequence on a dummy assembly with repeated pieces, a fixed piece, a removable stack and a missing specification. Include phone and desktop cases, keyboard-only navigation, a local-file launch and a reload of a saved link. This makes regressions visible before any real device is available.

The most useful change for future work is to distribute the interface and its acceptance tests as a device-neutral asset. That would make consistent presentation possible while leaving the geometry and physics to be established independently for each device.
