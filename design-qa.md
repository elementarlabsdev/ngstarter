# Notifications design QA

- Source visual truth: `/Users/developer/.codex/generated_images/01a08b3f-4edd-79d0-9997-c9ed45703794/exec-f8e6f63b-daaa-474c-aea6-dbf6e5ca98a3.png`
- Implementation: `http://localhost:4200/components/notifications`
- Implementation screenshot: Codex in-app browser capture from tab 2, inspected inline during this task; the browser API did not persist the capture as a workspace file.
- Viewport: 1440 × 1000 CSS px, device scale factor 1.
- Source pixels: 1418 × 1109 px. The implementation was reviewed as an 818 px-wide focused component region inside the docs page; no density resampling was required.
- State: light theme; default, unread, rich-content, hover/focus controls, and open action menu.

## Full-view comparison evidence

The implementation uses the selected flat activity-list direction: compact avatar-led rows, plain secondary content, time aligned in the upper-right corner, inset dividers, a restrained unread dot, and a neutral hover surface. The docs examples no longer render large independent cards or input-like content boxes. Rich variants retain their buttons, chips, and task metadata within the same row anatomy.

## Focused region comparison evidence

The `Notification list` example was inspected at 818 px width in both default and hover states. The timestamp remains in the upper-right metadata column while the absolutely positioned action control appears in its permanently reserved end slot. Comparing the two browser captures confirms that the message, timestamp, and row dividers do not move. The menu opened from the revealed control and exposed both actions.

## Required fidelity surfaces

- Fonts and typography: existing NgStarter font stack retained; actor weight, 14 px message hierarchy, 12 px time metadata, wrapping, and antialiasing match the library and the reference direction.
- Spacing and layout rhythm: 12 px vertical and 16 px horizontal row padding, 12 px avatar gap, compact content margins, inset dividers, a stable upper-right metadata column, and 40 px avatars create a consistent dense feed. Rich rows expand only for their actions or metadata.
- Colors and visual tokens: all surfaces and states use existing `--ngs-*` semantic tokens. Hover is neutral gray, unread uses the cobalt primary dot without a full primary tint, and destructive content uses danger tokens.
- Image and icon fidelity: real project avatar assets and Fluent icons are used. Semantic icon containers use theme tokens and remain sharp at component scale.
- Copy and content: basic, rich, unread, destructive, list, and menu-action examples render their intended content without clipped or merged labels.

## Comparison history

1. Initial implementation review found two P2 issues: the destructive example merged adjacent labels, and semantic icon color could disappear against its container.
2. Added explicit inline spacing around the destructive action and bound semantic icon colors through `--ngs-icon-color` plus danger/success/warning/info tokens.
3. Post-fix review showed correct destructive spacing and semantic containers. The hover check confirmed zero layout shift; the action menu opened correctly. No actionable P0, P1, or P2 issues remain.
4. Moved time into a dedicated upper-right grid column and rechecked default and hover states. The action button remains overlaid in its reserved slot without moving the timestamp or content.

## Findings

No actionable P0, P1, or P2 differences remain. The implementation intentionally uses the project’s real avatars and Fluent icons instead of the generated mock’s illustrative pixel avatar.

## Open questions

None.

## Implementation checklist

- [x] Compact row layout and inset separators
- [x] Plain secondary content without nested field styling
- [x] Unread dot using primary token
- [x] Destructive state using danger tokens
- [x] Hover/focus action reveal without layout shift
- [x] Rich variants aligned to the same component anatomy
- [x] Action menu interaction and console checked

## Follow-up polish

None required for the selected direction.

final result: passed

---

# Chalk theme design QA

- Source visual truth: `/var/folders/1d/fz5by63d34q8vxjmjfdxdz4h0000gn/T/codex-clipboard-8b6f131c-8eb8-45dc-9a4b-b538718ee340.png`
- Implementation: `http://127.0.0.1:4200/theme/playground`
- Implementation screenshot: Codex in-app browser capture from tab 1, inspected inline during this task; the browser API did not persist the capture as a workspace file.
- Viewport: 1280 × 720 CSS px, device scale factor 1.
- Source pixels: 1488 × 1026 px. Implementation pixels: 1280 × 720 px. The mock and playground contain different content layouts, so comparison was normalized to component-scale surfaces rather than full-screen geometry.
- State: Chalk theme, explicit light scheme; default controls, focused text field, table, and open action menu.

## Full-view comparison evidence

The rendered playground reproduces the selected Chalk art direction: a warm-white canvas, near-black graphite typography, restrained neutral supporting text, fine gray rules, compact square geometry, and a single chartreuse accent. The documentation shell remains intentionally different from the component-workshop mock because this change is a reusable theme, not a recreation of the mock screen.

## Focused region comparison evidence

Actions and form controls were inspected together for surface color, border weight, corner radius, typography, selection, checkbox, toggle, and field focus. The focused email field uses the graphite focus line from the Chalk palette so it stays visible on the warm-white surface. The lower data surface and open menu were then inspected for row rules, neutral elevation, square overlay geometry, disabled content, and accent consistency.

## Required fidelity surfaces

- Fonts and typography: the existing NgStarter DM Sans/system stack is retained; graphite foregrounds, regular body weights, compact labels, and strong headings follow the reference hierarchy without introducing a new font dependency.
- Spacing and layout rhythm: component sizing remains compatible with the library, while all work-surface radii resolve to 2–4 px and shadows remain restrained. Circular controls such as the toggle thumb keep their required shape.
- Colors and visual tokens: the palette is sampled from the reference direction—`#fbfaf9` warm white, `#11110f` graphite, `#d0d0d2` rules, and `#edf16e` chartreuse. Active text, icons, tabs, radio controls, and focus lines use graphite, while chartreuse is reserved for fills. Semantic danger, info, success, and warning colors are preserved.
- Image quality and asset fidelity: the theme introduces no raster or decorative assets. Existing Fluent icons remain sharp and inherit the revised semantic colors.
- Copy and content: playground copy remains unchanged and readable. The reference copy is not duplicated because the target is the theme token system rather than the mock page content.

## Comparison history

1. Initial post-implementation comparison found no actionable P0, P1, or P2 mismatch in the themed component surfaces.
2. Focus, table, and open-menu states were inspected separately; no additional blocking visual drift was found.
3. Follow-up screenshots exposed low contrast where chartreuse was used directly as text and icon color. The semantic roles were split: graphite is used for active text, icons, lines, and radio controls, while chartreuse remains the filled accent. Graphite on chartreuse measures 15.67:1. The sidebar heading, selected Components row, badge, arrow, active Overview tab, and checked radio were rechecked in the browser.

## Findings

No actionable P0, P1, or P2 differences remain for the light Chalk theme. The different page composition is an intentional scope boundary: the approved mock defines the visual language, while the existing playground supplies real library components for verification.

## Open questions

None for the approved light direction. The dark scheme has no matching source visual and was retained only as a compatible explicit consumer option.

## Implementation checklist

- [x] Warm-white business surfaces
- [x] Graphite text and calm neutral hierarchy
- [x] Chartreuse filled, selected, checked, and focused states
- [x] Graphite text, active icons, tab labels, radio controls, and focus lines meet contrast targets
- [x] Minimal 2–4 px corner geometry
- [x] Fine table, card, field, and overlay borders
- [x] Focused field and open menu visually inspected
- [x] Browser console checked with no errors

## Follow-up polish

None required for the selected light direction.

final result: passed


---

# Content Editor Carousel design QA — 2026-10-03

**Findings**

No actionable P0/P1/P2 findings remain after the final comparison. The library's existing DM Sans font, regular field labels, semantic outline colors, and theme radii are intentional adaptations of the mock. The demo retains its two real project images and existing captions/alt descriptions; the reference illustrates three images with different copy.

**Evidence**

- Source visual truth: `/Users/developer/.codex/generated_images/01a0fded-01bd-74f2-acae-57a18c11deaf/exec-a4a6036e-4e52-4178-82d1-f9ef2118afba.png`.
- Implementation: `http://127.0.0.1:4318/libraries/content-editor/content-builder`.
- Final implementation: `/Users/developer/.codex/visualizations/2026/10/02/01a0fded-01bd-74f2-acae-57a18c11deaf/carousel/carousel-implementation.png`.
- Combined final comparison: `/Users/developer/.codex/visualizations/2026/10/02/01a0fded-01bd-74f2-acae-57a18c11deaf/carousel/carousel-comparison.png`.
- Surrounding docs context: same directory, `carousel-context.png`.
- Mobile evidence: same directory, `carousel-mobile.png`.
- Viewports: default desktop 1280 × 720; responsive checks at 800 × 720 and 390 × 720 CSS px, device scale factor 1. Temporary overrides reset.
- Source: 1254 × 1254 pixels, component crop 1063 × 1119 normalized to 704 × 741. Implementation component: 704 × 776.875 CSS px, captured as 704 × 777 pixels by joining two overlapping real browser captures. No CSS resizing was used to fit the block into a screenshot.
- State: light theme, first image selected, fields unfocused; additional selected-thumbnail, field editing, action menu, replacement upload, drag, undo and image-viewer states inspected.

**Full-view comparison evidence**

The source and implementation are displayed together in `carousel-comparison.png`. Both use one outlined surface with a title/count and Add images action, a large preview with overlaid navigation and counter, the reorder helper directly above a filmstrip below the preview, then ordinary Caption and Alt text fields. No Grid controls or per-image inline rich-text editors are present.

**Focused region comparison evidence**

The same comparison is readable at 704 px per component. The helper/filmstrip and fields were specifically inspected: thumbnails now use 128 × 72 image previews, selection is outlined in primary blue, a distinct drag handle avoids accidental dragging while selecting, and the caption's unused subscript area has been removed. Alt retains the screen-reader hint. Overlay navigation stays inside the preview.

**Required fidelity surfaces**

- Fonts/typography: existing DM Sans/system stack, 16 px semibold title and regular library field/body typography retained. Caption and alt are single-line inputs; long input text scrolls normally instead of expanding the block.
- Spacing/layout rhythm: 16 px desktop padding, 12 px compact padding, 16:9 preview, 16 px main gaps, and a compact consecutive field pair. The slightly taller implementation accommodates actual NgStarter control metrics.
- Colors/tokens: surface, outline, primary selection/action, and on-surface colors use existing semantic tokens. The preview counter remains dark with white text; focused inputs retain the library's primary outline.
- Image quality/assets: existing project photographs and Fluent icons retained. Images use object-fit cover in previews and thumbnails, with the existing ImageViewer available for full inspection. Different supplementary photos in the generated reference are illustrative content rather than new required assets.
- Copy/content: Carousel, Add images, Drag to reorder, Caption, Alt text, and Describe the image for screen readers match the selected flow. Caption/alt content belongs to each selected image.

**Comparison history**

1. Initial implementation review found preview actions displaced below the image by Button's host positioning. Explicit absolute positioning restored the overlaid navigation/menu; reviewed in the browser before the first saved combined comparison.
2. The first combined comparison (`ngs-carousel-redesign-comparison-before.png` in the evidence directory) found P2 gaps: an unused caption subscript area separated the two fields, and undersized thumbnails made the filmstrip denser than the selected design. Removed empty subscript space and increased thumbnail/Add tile widths. The preview menu also received a rounded-square theme radius. Final combined evidence shows the corrected field spacing and thumbnail scale.
3. At 390 px, the flex item's automatic minimum width stretched the block beyond the viewport (P2). Added `min-width: 0` to the builder's block-content flex item. Final mobile evidence shows a 259 px block with clientWidth/scrollWidth both 257 px, and a 233 px filmstrip viewport with independently scrollable 488 px content. Preview, Add action and fields fit inside the block.
4. Rebuilt both targets, recaptured the desktop at its original viewport, and compared the final source/implementation together. No actionable P0/P1/P2 findings remain.

**Interaction and validation evidence**

17 targeted tests pass across extra-blocks and content-editor-renderer. Tests cover selected-image caption/alt updates, reorder selection stability, root history, replacement preservation, cancelled uploads and removal during an upload. Browser checks cover thumbnail selection, input updates, keyboard undo, pointer drag/reorder, replacement through the preview menu and image viewer. Console error log is empty. Production component and docs builds pass.

**Open Questions**

None. The reference has no empty/uploading/error or dark-theme visual target; those use existing NgStarter UploadArea, ProgressBar, Alert, and theme tokens. Empty/upload race handling is covered by tests.

**Implementation Checklist**

- [x] Preview with overlaid navigation, counter and image menu
- [x] Filmstrip below preview; Drag to reorder label above thumbnails
- [x] Stable selection when reordering/removing images
- [x] Ordinary per-image Caption and Alt text inputs
- [x] Add, replace, remove, accessible menu reorder, and root undo/redo
- [x] Mobile fitting and independent thumbnail scrolling
- [x] Source/implementation combined comparison and console check
- [x] 17 tests and both production builds

**Follow-up Polish**

No required polish remains. Existing theme-dependent font, border and corner metrics are accepted library adaptations.

final result: passed


---

# Content Editor Grid design QA — 2026-10-04

**Findings**

No actionable P0/P1/P2 findings remain. The selected second direction is implemented as a content-first grid with hover controls and a compact settings popover. Existing image editing, horizontal callout anatomy, and ordinary empty-paragraph behavior are retained from the user's earlier requirements. They intentionally differ from the mock's illustrative full-bleed photo, large callout, and vertically centered empty field; this change replaces the layout block rather than redesigning those content blocks.

**Evidence**

- Source visual truth: `/Users/developer/.codex/generated_images/01a0fded-01bd-74f2-acae-57a18c11deaf/exec-2ab1ff19-5e1e-49c3-93af-29656a0fc543.png`.
- Implementation: `http://127.0.0.1:4318/libraries/content-editor/content-builder`.
- Implementation screenshot: `/Users/developer/.codex/visualizations/2026/10/02/01a0fded-01bd-74f2-acae-57a18c11deaf/grid/grid-implementation.png`.
- Combined comparison: same directory, `grid-comparison.png`.
- Surrounding docs context: `grid-context.png`; mobile: `grid-mobile.png`; pre-control-fix evidence: `grid-before-controls-fix.png`.
- Desktop viewport: 1440 × 1024 CSS px, density 1. Source: 1464 × 1080 pixels. Source component crop: 1382 × 788, normalized to 928 × 529 so its 1048 px grid width maps to the implementation's 704 CSS px. Implementation crop: 1020 × 650 pixels; Grid itself is 704 × 591.492 CSS px. Captures use actual component geometry without CSS scaling.
- Mobile viewport: 390 × 844 CSS px, density 1; all temporary viewport overrides reset. Pointer drag additionally checked at the browser's default 1280 × 720 viewport.
- State: light theme, four cells in two columns, Medium gap, mobile stacking enabled, settings popover open. The reference highlights an empty paragraph while the implementation capture focuses the settings trigger; these are different focus states, not a missing focus indication. Focused cells show a primary outline in the browser.

**Full-view comparison evidence**

Source and implementation are displayed together in `grid-comparison.png`. Both place overview text and a meeting-room image in the first row, a green callout and an ordinary empty content cell in the second row, with a small Grid label and settings trigger above. The right-hand settings panel contains Columns 2/3/4, Gap, Stack on mobile, helper text, and Add cell. The finished component preserves the existing image Alt field and resizer; their space makes the first row taller. The existing compact callout makes the second row shorter. These are deliberate reuse of the editor's content blocks rather than layout failures.

**Focused region comparison evidence**

The combined capture is readable at actual library component scale. Selected-column fill is primary blue and all three buttons occupy equal widths. Cell action buttons sit at the upper-right edge without consuming content height. Whole-cell handles sit above cells so they do not overlap the nested plus/drag controls. Nested controls remain outside cell content, and empty cells contain normal paragraphs rather than Add block tiles. The mobile capture shows a settings panel that fits the viewport; DOM measurements show clientWidth and scrollWidth both 224 px for the grid, with one column.

**Required fidelity surfaces**

- Fonts/typography: existing DM Sans/system stack and NgStarter control metrics retained. Body copy is regular, titles use existing heading styles, and helper text remains readable. The mock's larger simulated controls are adapted to the library's actual sizing; no new font dependency is introduced.
- Spacing/layout rhythm: ordered rows of equal-width tracks, 16 px cell padding, 12/24/36 px gap settings, dashed editor-only boundaries, and a 256 px settings panel. Empty cells have a 160 px minimum height. Cell controls do not affect track sizes. On constrained desktop widths CDK repositions the panel within the viewport; with sufficient room it appears to the right as in the selected design.
- Colors/tokens: surface, foreground, outline, primary selection/focus, and callout colors come from existing semantic theme tokens. The controls inherit the active theme; the supplied visual target is light-only.
- Image quality/assets: existing `/assets/chairs.jpg` is retained, sharp at its rendered size, preserving its natural aspect ratio and existing resize affordance. Its wider crop differs from the generated illustration. All controls use existing Fluent icons; the established tip callout uses its existing lightbulb icon.
- Copy/content: Grid settings, Columns, Gap, Small/Medium/Large, Stack on mobile, helper copy, and Add cell match the selected flow. Overview text matches the reference. Callout content demonstrates ordered grid cells rather than duplicating the mock's illustrative note.

**Comparison history**

1. Initial browser review found P2 overflow: the Image block used a fixed 704 px container inside a roughly 308 px cell. Made that container responsive with a 704 px maximum. Post-fix measurements confirm Grid clientWidth equals scrollWidth at desktop and mobile sizes.
2. Initial review found P2 invisible selection: Segmented measured its thumb while popover content was hidden and kept a zero-width thumb. The Grid settings panel paints selected buttons directly and distributes them evenly. Final combined evidence shows the primary selection and equal-width controls.
3. P2 cell action placement: Button host positioning overrode the template utility, placing an ellipsis in content flow and adding 28 px to each cell. Set explicit component-scoped absolute positioning. The pre-fix capture and final comparison show the corrected upper-right placement and restored padding.
4. Pointer verification found a P2 hit-area collision between the whole-cell grip and the nested block plus control. Moved the whole-cell grip above the cell. Browser dragging now swaps overview/image cells, and keyboard undo restores their original order. The CDK pointer regression test also passes and confirms nested block contents remain in their own cells.
5. Recaptured the final desktop implementation and compared it together with the normalized selected image. No actionable P0/P1/P2 findings remain; the retained image controls, compact callout, existing typography, and ordinary paragraph placement are explicit adaptations to prior editor requirements.

**Interaction and validation evidence**

Browser checks cover 3-column reflow without losing cells, Large gap, adding/focusing/editing a fifth cell, moving/deleting it from its menu, whole-cell pointer drag, and keyboard undo. Preview renders four cells in two columns with zero editor action buttons. Console error log is empty. All 43 tests in 8 Content Editor test files pass, covering nested text formatting/history, shared insertion menus, Enter behavior, cycle prevention, pointer block transfers, whole-cell pointer reordering, duplication IDs, upload behavior, and renderer container-query stacking. Production component and docs builds pass.

**Open Questions**

None. Columns compatibility and data migrations are deliberately omitted as authorized by the user. Dark/empty/upload states have no separate image target and use existing themed editor components.

**Implementation Checklist**

- [x] Columns replaced by native Grid data and renderer
- [x] Independent cell content preserved while reflowing 2/3/4 columns
- [x] Gap and mobile stacking settings in a shared NgStarter popover
- [x] Hover/focus controls outside nested content
- [x] Ordinary empty paragraphs and shared global insertion menu
- [x] Add, delete, reorder, duplicate, undo/redo and pointer regression checks
- [x] Desktop/mobile overflow and read-only preview checked
- [x] Combined visual comparison and browser console checked
- [x] Production component/docs builds

**Follow-up Polish**

None required for this layout replacement. Existing content-block editing fields and anatomy are accepted adaptations rather than new redesign scope.

final result: passed

---

# Content Editor Carousel Preview design QA — 2026-10-04

**Findings**

No actionable P0/P1/P2 findings remain. The selected second direction is implemented as a read-only photo carousel with overlaid navigation, a caption/count row and clickable photographic thumbnails. Existing project photos, Fluent icons and theme metrics are retained. The main image uses an undistorted 16:9 crop; the generated reference's illustrative photo is slightly wider. Previous/Next boundary states deliberately disable navigation beyond the available images.

**Evidence**

- Source: second displayed design, `/Users/developer/.codex/generated_images/01a0fded-01bd-74f2-acae-57a18c11deaf/exec-3e336a3f-b987-4ecd-acc8-4c3c85382712.png`.
- Implementation: `http://127.0.0.1:4318/libraries/content-editor/content-builder`, Preview dialog.
- Evidence directory: `/Users/developer/.codex/visualizations/2026/10/02/01a0fded-01bd-74f2-acae-57a18c11deaf/carousel-preview`.
- Final combined comparison: `comparison.png`; final component: `preview.jpg`; full browser context: `context.jpg`.
- Initial comparison: `comparison-initial.png`; initial context: `context-initial.jpg`.
- Additional states: `mobile.jpg` (second image selected), `dark.jpg` (first image), `viewer.jpg` (second image in ImageViewer).
- Desktop: 1440 × 1024 CSS px, density 1. Source: 1586 × 992 pixels; source component crop: 1372 × 906, normalized to final component width, 777 px. Final implementation: 777 × 569.0625 CSS px, captured from a full browser screenshot using measured DOM bounds. No CSS scaling was used to fit the component.
- Mobile: 390 × 844 CSS px, density 1. Component clientWidth and scrollWidth are both 295 px; main image is 295 × 165.9375 px. Resizing preserves the selected second image and scroll position at its new width. Temporary viewport and theme overrides were restored.
- Comparison state: first image selected, light theme, no focused thumbnail. The source includes no editor controls, and the renderer likewise has no upload, drag-to-reorder or caption/alt fields.

**Full-view and focused comparison**

Source and final implementation are shown together in `comparison.png`. Both use one dominant photo on the base surface, circular overlaid chevrons and expand action, then left-aligned caption/right-aligned count and a compact filmstrip with a primary selection outline. The slightly taller photo preserves a standard 16:9 presentation using the real project photograph. The final comparison remains readable at 777 px per component; caption, count, selected thumbnail and action placement were inspected directly at this scale, so a separate enlarged region is unnecessary.

**Required fidelity surfaces**

- Fonts/typography: existing NgStarter DM Sans/system stack and 14 px caption/count retained. Body copy is regular, and captions retain Headless Editor marks and links.
- Spacing/layout: explicit zero figure/figcaption margins avoid inherited prose offsets. Photo spans full width, row gaps are 16 px, thumbnails are 128 × 72 px, and the strip scrolls independently when needed.
- Colors/tokens: caption, count, selection and backgrounds use existing semantic theme tokens. Overlay controls remain white with dark icons for predictable contrast over photographs; dark-theme caption/count remain readable.
- Image quality/assets: real `/assets/chairs.jpg` and `/assets/chairs2.jpg` load at 1280 px natural width. Photo and thumbnail crops use object-fit cover without distortion. Full-size viewing remains available through the existing ImageViewer.
- Copy/content: the caption belongs to the selected image, and the count updates as `1 of 2` / `2 of 2`. Alt is retained on the main image. Empty captions omit text; a single image omits count, filmstrip and navigation; an empty gallery emits no reader chrome.

**Comparison history**

1. The first valid combined comparison found P2 discrepancies: thumbnails were too narrow and inherited figcaption margins increased the image/caption gap. It also showed a rounded-square expand control instead of the selected circular shape.
2. Increased thumbnails to 128 × 72 px, removed figcaption margin, set consistent 16 px row gaps and restored a circular expand control.
3. Rebuilt, recaptured at the same desktop viewport/state, normalized the source to the actual component width and inspected both images together. Final evidence shows the corrected filmstrip scale and spacing. No actionable P0/P1/P2 findings remain.
4. Mobile and dark-theme captures confirm fitting, readable navigation and preserved selection. Full-size viewer opens the selected second photo, and pointer dragging advances the carousel without opening the viewer.

**Interaction and validation evidence**

Browser checks cover thumbnail selection, previous/next navigation, ArrowRight/Home keyboard navigation, pointer slide dragging, full-size viewing, selected-slide preservation on resize, mobile fitting and dark theme. Console error log is empty. All 7 tests in the gallery and ContentEditorRenderer suites pass; new tests cover visible photo/button geometry, responsive sizing, synchronized caption/selection/accessibility, selection stability after content reorder/removal, empty/single-image states and opening the selected image in ImageViewer. Production component and docs builds pass. Git diff whitespace check passes.

**Open questions**

None. Single-image and empty states have no independent source mock and use a reduced reader-only presentation.

**Implementation checklist**

- [x] Large photo with circular overlay navigation and full-size action
- [x] Shared selected-image caption/count row
- [x] Clickable thumbnail strip with selected outline
- [x] Keyboard and pointer navigation
- [x] Stable selection after content changes and viewport resize
- [x] Empty/single-image behavior and retained alt text
- [x] Final combined visual comparison, mobile and dark checks
- [x] 7 browser tests, component/docs production builds and console check

**Follow-up polish**

None required. Existing library type, radius and photograph crop are accepted product adaptations.

final result: passed

# TreeSelect design QA

- Source visual truth: `/Users/developer/.codex/generated_images/01a1409f-f9bc-7ca0-bf45-7b9c61b4474b/exec-5866b95f-521c-478a-93b2-1b30b9b90b2c.png` (first displayed design).
- User constraint: use the existing Select/Option styles and default theme dimensions rather than literal mockup sizes and colors.
- Implementation: http://127.0.0.1:4300/forms/tree-select
- Browser screenshot: `/Users/developer/.codex/visualizations/2026/10/15/01a1409f-f9bc-7ca0-bf45-7b9c61b4474b/tree-select-redesign/browser.jpg`.
- Focused screenshot: `/Users/developer/.codex/visualizations/2026/10/15/01a1409f-f9bc-7ca0-bf45-7b9c61b4474b/tree-select-redesign/component.jpg`.
- Combined comparison: `/Users/developer/.codex/visualizations/2026/10/15/01a1409f-f9bc-7ca0-bf45-7b9c61b4474b/tree-select-redesign/comparison.png`.
- Viewport: 1280 × 720 CSS pixels, browser capture 1280 × 720 pixels (density 1).
- Source: 1322 × 1190 pixels. The component crop was normalized from 983 × 885 pixels to 393 × 354 pixels so its field is approximately 384 CSS pixels wide. This is a component concept, not a literal full-page screenshot.
- State: light default theme, Department = Frontend, Engineering expanded, search focused.

## Findings

No actionable P0/P1/P2 findings remain for the requested component scope.

- Fonts and typography: DM Sans and the default 14px field/option typography are used. Existing library CSS controls line height and weights.
- Spacing and layout: field and popup widths both measure 384px. Field/search height is 40px. Rows measure 37px from the existing 36px minimum plus theme padding/line height, exactly as the shared Option styling specifies. The collapsed two-row popup measures 126px; expanding nodes grows the content. SelectBody applies the theme's 256px maximum to the scrolling body. No empty fixed-height area or Done button remains.
- Colors/tokens: selected, hover, focus, radius, border, shadow, padding, arrow and clear affordances reuse Select/Option CSS. The neutral selected background and search underline intentionally follow default.scss instead of the concept's blue tint and boxed search.
- Image/icon quality: real NgStarter Icon/Fluent icons render the chevrons, magnifier, clear action and selected checkmark. No raster UI or handmade icon drawing is used.
- Copy/content: the existing demo departments are preserved, so the implementation has four expanded rows versus six in the concept. This explains the shorter panel and is an accepted data difference, not missing UI.

## Comparison history

1. The supplied original implementation had fixed blank space, a footer action, an oversized trigger treatment, and insufficient selection emphasis. These issues were identified before implementation.
2. Shared Select/Option mixins, SelectHeader/SelectBody, automatic content sizing, and a selected checkmark replaced that treatment. Browser measurements and the focused combined comparison above confirm the correction. The selected ancestor path is expanded on reopening.

## Interaction checks

- Single selection updates the form and closes the panel.
- Reopening reveals the selected leaf and checkmark.
- Search retains ancestors (covered by browser/unit checks).
- Multiple selection updates Read to Read, Write with the expected parent state.
- Escape closes and restores focus; Tab closes without a focus trap.
- Lazy loading, disabled values, forms/reset and stale requests pass the scoped browser tests.
- Browser console checked after the final component interactions: no errors.
- Scoped tests: 14 passing in Chromium.
- Existing Select and Option CSS before/after mixin extraction compiles byte-for-byte identically.

## Implementation checklist

- [x] Reuse existing Select/Option styles and default tokens.
- [x] Remove fixed height, empty footer and disabled leaf buttons.
- [x] Match popup width to the complete field.
- [x] Verify selected, collapsed, expanded and multiple states.
- [x] Compare source and browser evidence together.

## Follow-up polish

No P3 changes are required for this request. A separate mobile or dark-theme audit was not requested.

final result: passed

# Default Cobalt UI kit

The [live reference](http://127.0.0.1:4317/theme/cobalt) opens on Cards & data in Compare mode. The [specification](projects/components/styles/themes/COBALT.md) documents type, geometry, colors, component states and migration options.

## Scope

The registry lists 127 entry points. Changes touch 105 directly. The other 22 cover composition, inherited styles and utilities with no separate visual treatment.

- FormField, Select, Option and overlay tokens cover Input, Autocomplete, TreeSelect, CountrySelect, CurrencySelect, DateFormatSelect, TimezoneSelect and Timepicker.
- Confirm uses Dialog and Button. The same theme supplies Icon, Divider, SplashScreen, ImageZoomViewer and DigitRoller with colors, measurements or typography.
- ColorScheme, HeadlessEditor, HeadlessStepper, InputMask, InputValidator, Layout, Overlay and VisualBuilder retain their existing behavior and host styling.

## Browser checks

- Compared the light and dark card layouts at 1448 px. The selected row keeps both rounded ends. The 24 px checkbox sits in a 72 px column. The large card uses the same CardHeader, CardTitle, CardContent and CardFooter components as the library.
- Checked 897 px and 375 px widths. In narrow rows the status moves below the amount. At 375 px the 20 px checkbox sits inside a 48 px column.
- Selected the second row in each [DataView](http://127.0.0.1:4317/theme/cobalt?section=data). Measured the checkbox at 20 px with 20 px clearance on both sides in the 60 px selection cell.
- Checked [Controls](http://127.0.0.1:4317/theme/cobalt?section=controls) for error, disabled, busy and mixed states. The USD suffix stays clear of the numeric value. Inspected [Navigation & feedback](http://127.0.0.1:4317/theme/cobalt?section=feedback) on desktop and mobile.
- The [index](http://127.0.0.1:4317/theme/cobalt?section=catalog) supports lookup by component or token. Searching for `chip-dot-color` finds Chips with its import, inputs, tokens and documentation link.

## Automated checks

The Chromium suite passed 804 tests in 99 files. Package and DialogClose verification passed. The documentation build reported warnings for the initial bundle, PDF builder and video player style budgets and CommonJS dependencies.

# Aero UI kit review

The [live kit](/theme/aero) uses the default theme. The [catalog](/theme/aero?section=catalog)
maps all 127 registry entries to design sheets. The browser review covered 115 entries with
registered documentation paths and 12 without their own registered path. Shared primitives
were checked in context, including the overlay in a dialog, the loading bar during navigation
and the validator on the card number input. Each example was captured in both color schemes.

## Geometry and states

- Checked the 16 sections in light and dark mode at 1440 × 1000 and 390 × 844. The sheet
  had no horizontal overflow at either width. Wide data regions can scroll internally.
- The standard field is 46 px tall with a 14 px radius and no resting border. The fill is
  `#EAF0FA` or `#19263D`. Focus preserves the height. The default card has a 24 px radius,
  zero border width and a 24 px, weight 800 title. The featured title uses 34 px.
- The DataView selection column measures 60 px, with 20 px on each side of a 20 px checkbox.
- Run `npm run verify:aero -- http://localhost:4200` against the running docs application.
  The check covers 848 rendered properties across all 16 sections and the Table documentation
  in both schemes. It verifies the index links and checks row selection and deselection.
  Table and DataView have 13 px header corners. The Table example uses 14 px, weight 600
  headers, and the selection fill stops at the rounded outer cells. DataView leaves 6 px
  between the header and the first row. Adjacent dividers disappear on selection.
  The alert disclosure stays at the right edge as its content collapses. The tooltip
  measures 36 px high. The test also checks focused picker fields, outlined buttons,
  the builder preview position and the absence of a fade on rolling number tiles.
  The rail contains seven 48 px square targets spaced 66 px apart. The empty label
  slot takes no space. Measurements cover all eight swatches, the 376 px slider
  rail, the builder canvas and its selection frame, the three timeline titles,
  notification divider insets and the separator between collapsed panels.
  The disabled field uses a 40% surface overlay on the original input background.
  The checks cover both the underlying colors and the alpha of the layer. The
  layer leaves external labels unchanged and does not intercept pointer events.
  Both the pinned and scrolling panes of DataView are checked for a continuous
  divider with 18 px insets only at the outer edges.
  It exercises range selection, removable chips, time and opacity, emoji shortcuts, block insertion,
  rapid typing, empty reply validation, text and attachment-only replies, adding and removing
  reactions, and image zoom. It also checks
  sidebar collapse, split panes, menu items, announcements, event dates, timeline titles,
  tracker labels and whether the select trigger clips chips before or after removal.
  It checks calendar markers, the chart gradient stops, the code panel, the whiteboard
  border and keyboard access to the Kanban options and add actions. In the editor,
  the pencil selects the heading. The check toggles bold twice and verifies that
  both the document and the pressed state change. The comparison slider responds
  to arrows, Page Up, Page Down, Home and End. The preview expands and collapses.
  Additional checks cover keyboard hints, focus rings, disabled field icons, multiline padding,
  suffix icons, expansion borders and the filter value chevron. The chevron opens a list for
  array fields. Numeric values have no chevron.
  Open phone and currency menus use the secondary text color for codes and symbols.
  The checks measure the slider rail, thumb and stepper connectors. Opacity follows
  keyboard input in both directions between the field and slider.
  The square crop measures 264 px on desktop and 200 px on mobile. Both dimensions are
  rechecked after returning to desktop. A nested image reads the root editor layout mode.
  The browser test waits for both the first heading and the nested image description and
  reports Angular template errors.
  The carousel starts on slide two and keeps that slide centered through a resize to
  390 px and back. The phone field accepts focus on the number and opens the country
  menu from the trailing chevron. Both checks run in each scheme.
- Package and dialog checks passed. The component suite includes tests for insertions in the
  compact block editor, multi-key input between renders, saved whiteboard corner radii
  and font weights, numeric chart spacing and highlighted digit positions.
  The component test run passed 821 tests in 105 files. The highlighter tests cover
  an explicit theme change and clearing the content while a render is pending.
  The registry test checks that the dismiss glyph is available during server rendering.
- In each scheme, 84 example previews inherited the documentation article's text color.
  After isolating the preview typography, none of the 127 sampled previews inherited it.
- The production audit captured all 254 examples and sampled 11,124 elements.
  The editor and PDF viewer were measured after the media loaded and layout stabilized.
  The Image Designer and Content Editor examples were recaptured after fixing the font
  request and nested image layout. The audit runs with external requests blocked. Outside
  the examples, remote badges in the documentation header can appear as missing images.
  Within each light and dark pair, widths, heights, font sizes, weights, corner radii,
  padding and gaps matched.
  Across all sampled pages, 3,368 visible icon instances contained SVGs with remote
  requests blocked. Repeated instances on the same documentation page count separately.
  Matching geometry across schemes does not measure fidelity to the design.

## Text comparison

- In the thirteenth pass, 2,128 out of 2,130 PDF text runs were paired across 32 sheets.
  The matching process normalizes case, repeated spaces and dash variants. It matches
  nearby labels once, combines adjacent field values and affixes with the same styling,
  and checks the resulting font size, weight and text color. All paired values agreed.
  Positions are approximate anchors for pairing. The results exclude kerning,
  antialiasing and the final rasterized edges of text.
- Input values, placeholders, line counters and the Shiki spans are included. Whiteboard
  labels were sampled at the canvas drawing call. The agreement text was read from
  the two bundled PDFs at their displayed page size. The two unpaired runs are the
  video timestamps. The local file starts at 00:00 and lasts 20 seconds. The mockup
  shows 01:24 of 03:30.
- Moving choice labels, radio-card icons and the Aero code panel into the library
  removes dependencies on the documentation layout. Additional checks cover disabled
  values, the numeric code accent, the opacity suffix and the transition from muted
  preview lines to full contrast when Expand opens.

## Fidelity limits

Compared 32 pairs of desktop screenshots at the same viewport. A pixel was counted as
different if any RGB channel differed by more than 16 on the 0–255 scale. The median
fraction of differing pixels fell from 7.82% to 4.42% in the first pass, 3.28% in the
second, 2.64% in the third, 2.59% in the fourth, 2.44% in the fifth, 2.13% in the sixth,
2.07% in the seventh, 2.06% in the eighth, 1.98% in the ninth, 1.97% in the tenth,
1.72% in the eleventh, 1.49% in the twelfth and 1.3213% in the thirteenth.
All 32 sheets improved in the latest comparison. The previous captures and
design PNGs matched their archived copies byte for byte. Production Chromium
captures were taken at the original size. No region was masked. The median
changed from 21,448 to 19,026.5 pixels. Across all 46,080,000 pixels the
fraction above the threshold fell from 1.6393% to 1.5015%.

The latest changes align text in fields, segmented controls, calendar headings
and weekdays, the paginator and the inline Expand action. Adjustments to the
navigation, board header and editor samples keep the adjacent controls in place.
A shared letter spacing for the two parts of the kit wordmark accounts for
some of the improvement on every sheet. The 77 × 43 crop at (94, 35) still
contains 51 differing pixels in light mode and 54 in dark mode, even with Manrope
at 29 px and weight 800. The comparison report includes a magnified view of
these glyph edges. This crop is included in the full-screen measurement.

The regional comparison uses the same threshold for 127 named regions per scheme.
77 entries have a direct example on a sheet. For 50 entries the comparison uses
a related part of the design, such as the workspace for a sidebar. Regions can
overlap. They cannot be summed or treated as independent reference components.
The report compares the same coordinates before and after each change, with
the standalone documentation screenshot shown separately. Of the 254 regional
comparisons, 182 improved and 72 had unchanged pixel counts.
The metric covers the whole sheet, including text rasterization, shadows and active controls.
The 254 example screenshots check rendered components and theme application. Separate
reference images are unavailable for every component state. The Aero demo enables Send
and returns focus to the editor with a message when both the reply and attachment are empty.
The library still disables empty submissions by default. The video uses real media duration.
The picker reference shows 100% opacity with the thumb at about 82%. The live field
and thumb both start at 100% to keep the displayed and editable values consistent.
The project timeline and charts use live components. The compact emoji picker uses icon
shortcuts and switches to the searchable collection when a query is entered.
