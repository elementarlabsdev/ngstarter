# Default Aero

The Default kit for NgStarter dashboards. Open the [interactive reference](/theme/aero) in the docs. Use **Compare** for the same specimens on light and dark surfaces. The **Tokens** page reads the CSS values from the current scope. Copy a variable reference when implementing a screen so the screen continues to respond to theme changes.

## Foundations

| Role | Light | Dark | Usage |
| --- | --- | --- | --- |
| Canvas | #EFF4FC | #0B1120 | App background and gutters |
| Surface | #FFFFFF | #151F32 | Cards, menus, dialogs, table body |
| Recessed | #F3F6FC | #1D2B43 | Header rows, segmented controls |
| Input | #EAF0FA | #19263D | Borderless resting field |
| Ink | #0B1936 | #F6F8FF | Values, headings and labels |
| Secondary ink | #596B88 | #A6B6D2 | Captions, hints and supporting lines |
| Primary | #2058F6 | #86AEFF | Main action, focus, selected controls |
| On primary | #FFFFFF | #071733 | Text and icons on primary |
| Selection | #E3EDFF | #233B66 | Active row and current navigation item |
| Divider | #E2E9F5 | #293951 | Separate adjacent records |
| Outline | #CCD8EB | #425470 | Interactive edges |
| Review | #F0E9FF | #392E5D | Pending review |
| Success | #D9F8EC | #123E3B | Completed work |
| Warning | #FFF1D3 | #473520 | Needs attention |
| Danger | #FFE6EB | #4B2836 | Failed or destructive operations |

Use container and on-container pairs for readable status text. Pair every dot with a label. Use Manrope with system fallbacks. Match text size to its job.

| Style | Size / leading | Weight | Example |
| --- | --- | --- | --- |
| Display | 44 / 52 | 800 | Product title |
| Page | 34 / 42 | 800 | Deals |
| Section | 24 / 32 | 800 | Team members |
| Body | 16 / 24 | 500 | Record name |
| Control | 15 / 20 | 700 | Save changes |
| Caption | 14 / 20 | 600 | Last updated |

Use a 4 px grid. Allow 4 between related lines, 8 between an icon and label, 12 between controls, 16 between form rows, 26 inside cards and 24 between sections. Corners are concentric where possible. Use 6 for checks, 11 for small buttons, 14 for fields, 12 for menu items, 18 for floating panels, 24 for cards and dialogs, and a full radius for avatars, switches and status pills. Elevation increases from a fine resting edge to a floating menu and finally a modal over a blurred scrim.

## Component anatomy

| Family | Contract | Interaction |
| --- | --- | --- |
| Button | Small 36, regular 44, large 52. Icons 16, 20, 24. Symmetric padding, one 8 px gap. | Filled for primary, tonal for secondary, outline for adjacent actions, text for low emphasis. Busy replaces content in place and preserves width and accessible name. |
| Icon button | Square hit area equal to control height. Outlined tools share the field corner. | Supply a name and tooltip. Show focus outside the hit area. |
| Form field | A 46 px field has a tinted background and zero border width. Floating labels use 56 px. Align prefix, input and suffix on one axis. | Keep dimensions fixed across hover, focus, invalid and disabled. A 1.6 px focus stroke straddles the edge with 0.8 px inside the field and a halo extending 4 px outside. A focused error retains danger color. Reserve a line for hint or error when necessary. |
| Selection | Checkbox and radio 20 × 20 with a 1.6 px resting stroke. Switch 46 × 26 with 20 px thumb, 3 px inset. | Check, dash and radio dot distinguish states. Switch changes position. Include the label in the target. |
| Segmented | 4 px inset on recessed track. Raised surface for current option. | Follow selection with the thumb. Use disabled and keyboard focus independently. |
| Tabs and navigation | Active tab uses a 4 px baseline. Current navigation uses a selected surface and primary icon. | Separate persistent selection from transient hover. |
| Menu and options | 18 px floating panel, 8 px frame, 46 px rows and 12 px inner radius. | Anchor to the opening theme, support keyboard traversal and Escape. |
| Cards | Borderless surface, diffuse shadow and a bold 24 px heading by default. Group title, content and footer. | Reserve higher elevation for overlays. |
| Table and lists | 50 px header, 56 px Table rows and 50 px DataView rows. Avatar rows use 66 px or 52 px compact. | Align numeric columns on the end, use tabular figures. Keep selected records visible on hover. |
| Chip and avatar | 29 px status with small leading dot. 32 px filter chip. Overlapping portraits use a surface separator. | Status is read-only. Filter chips and removal controls expose their own actions. |
| Alert and progress | Leading icon, title and optional supporting text. Thin rounded track with labeled progress. | Include text for severity and current value. |
| Dialog | Floating surface, 24 px corners, title, content and trailing actions. | Close, Cancel and Escape dismiss. Disable confirmation until valid and return focus to opener. |

## States and motion

Use a 2 px high-contrast focus outline with separation for keyboard use. Fields use a primary edge and soft outer halo. Hover changes the surface, press deepens it, and disabled controls lose elevation. Keep layout stable. Use 140 ms for color and edge changes, 200 ms for moving parts, and honor reduced motion. In dark mode use a deeper shadow and surface contrast to separate raised cards from the canvas.

## Integration

```scss
@use '@ngstarter-ui/components/styles/themes/default';
```

Use primitive tokens for scale, semantic tokens for purpose and component tokens for local adjustments. A component's fallback must allow inherited overrides. Check light, dark and nested scopes, keyboard focus, long labels, empty results, validation and compact widths before shipping.

## Sizes and selection

- Card defaults to `raised`. Set `appearance="outlined"` for an explicit border or use `provideCard({ appearance: 'outlined' })` to keep this application-wide.
- Use `data-ngs-size="lg"` on a featured Card. It uses 28 px insets, 34 px titles and 44 px actions. The standard Card keeps a 26 px inset.
- List supports `data-ngs-size="lg"` and `"sm"`. A leading Checkbox in the avatar slot occupies a dedicated column. In large rows its 20 px square is centered inside 60 px.
- DataView reserves 60 px for selection by default. Its 20 px checkbox has 20 px of clear space on each side. Use `selectionWidth` to adjust the virtual layout. Table and NativeTable use `--ngs-selection-column-width`. Set `aria-selected` on selected rows.
- Paginator offers `showPageNumbers` for known totals. NumberInput offers `hideControls` for amounts with a currency suffix.

## Angular usage

```ts
import { Button } from '@ngstarter-ui/components/button';
import { Chip } from '@ngstarter-ui/components/chips';
```

Add Button and Chip to the standalone component imports.

```html
<button ngsButton="filled" size="lg" [loading]="saving()">Save changes</button>
<button ngsIconButton ngsButton="outlined" size="sm" aria-label="More actions">
  <ngs-icon name="fluent:more-horizontal-24-regular"/>
</button>
<ngs-chip tone="review">In review</ngs-chip>
<ngs-chip tone="warning">Proposal</ngs-chip>
<ngs-chip tone="success">Won</ngs-chip>
```

The icon example also uses Icon from `@ngstarter-ui/components/icon`. Button accepts `sm`, `md` and `lg`. Omit size to inherit the surrounding toolbar or form height. Chip accepts `info`, `review`, `success`, `warning` and `danger`. Omit tone for a regular chip.

## Reference pages

| Page | Inspect |
| --- | --- |
| [Design gallery](/theme/aero?section=gallery) | Search design sheets and open linked examples |
| [Overview](/theme/aero?section=overview) | Interactive specimens at their default size |
| [Tokens](/theme/aero?section=tokens) | Color roles, typography, geometry, elevation and computed theme variables |
| [Controls](/theme/aero?section=controls) | Button sizes, icon controls, busy and disabled states |
| [Fields](/theme/aero?section=fields) | Resting and focused inputs, validation, passwords, PIN and regional controls |
| [Tables](/theme/aero?section=data) | People, search, tabs, navigation, table and pagination |
| [Feedback](/theme/aero?section=feedback) | Progress, severity, loading and empty states |
| [Cards and data](/theme/aero?section=deals) | Search, filters, selection, create, archive and restore |
| [Component index](/theme/aero?section=catalog) | Public imports, inputs, related CSS tokens and links to full component examples |

## Verify the rendered theme

Start the docs app with `npm run start:docs`. In another terminal run
`npm run verify:aero -- http://localhost:4200`, replacing the origin if needed.

The check opens Chromium in light and dark mode at 1440 × 1000. It verifies 500 rendered
properties across all 16 sections, including the positions of the first and last catalog
entries, the selection column in DataView and the sizes of multiline and PIN inputs. It exercises
calendar ranges, removable chips, time and opacity controls, emoji shortcuts, image zoom,
keyboard adjustment of image comparison and opacity, preview expansion and collapse,
block insertion, rapid typing, reply validation, file attachments and toggling reactions.
It checks the crop at both widths and verifies that a nested image and the first heading
render together in the content editor. It tests the country
selector at the end of the phone field and checks carousel alignment at 390 px, then
at 1440 px again and after moving both forward and backward. It also compares
the catalog links with the component registry in both modes.
A link check covers navigation only. For a visual review, open the linked example
and compare its states with the relevant design sheet. Review directives, validators
and headless features in the components that use them.

## Optional presentation settings

- The slider has an 8 px track and a 22 px thumb with a 4 px primary rim.
  `--ngs-slider-rail` uses the outline variant and `--ngs-slider-handle-bg` follows
  the surface. Tick positions start at the minimum value and follow the same step
  as dragging. The active ticks follow the selected interval.
- The horizontal stepper uses a 3 px connector and 42 px circles. Pending steps use
  `--ngs-stepper-pending-bg`, which follows the recessed surface in each theme.
- Secondary labels in country, currency and phone selectors use the same muted
  color as the field icons. This applies both in the trigger and in the overlay.
- The selected segment casts a 1 px shadow using the outline variant at 60% opacity.

- Image Designer uses the bundled Manrope family for new headings, subheadings and
  body text. Set `defaultFont` to change all three. A layer with its own font keeps it.
  The designer tries the document's local font faces before requesting an external family.
- Single-line Manrope inputs use `--ngs-field-input-end-padding` (2 px on the block
  end). Segmented labels use `--ngs-segmented-label-end-padding` (2 px). These
  optical adjustments keep the control height and icon alignment unchanged.
- Standard multiline fields use `--ngs-field-textarea-padding` for 8 px above the text
  and 4 px below. Floating labels and autosizing retain their own spacing.
- `--ngs-choice-card-stroke` sets the selected radio card outline to 1.6 px. The extra
  stroke extends outward to preserve the content area.
- `--ngs-switch-thumb-shadow` defaults to `none`. Menu icons use
  `--ngs-menu-item-icon-opacity` at full opacity.
- `--ngs-expand-button-min-width` sizes the expansion trigger up to the available
  width. The content preview uses 148 px.
- In row mode, FilterBuilder shows a chevron for list values. Long labels truncate
  before the chevron. The numeric value opens an input.

- On the datepicker calendar, `showAdjacentDays` fills the first and last weeks with
  muted day numbers. Only days in the displayed month are selectable. Use `markedDates`
  for event dots. The range highlight joins the two endpoints.
- In a select trigger, a toned chip with a removal action places the button before the label.
  Use `ngsChipRemove` and update the selection on `removed`. The trigger reserves room
  for the full chip height, including after the selection changes.
- The default list title is 15 px. Large list rows use a 16 px title at weight 700.
  Navigation counters use the info container and its foreground in both color schemes.
- Event dates, timeline titles, tracker labels, suggestion spacing and upload area padding
  inherit their defaults from the theme. Consumers can override the matching component
  tokens inside a local theme scope.
- Set `--ngs-announcement-message-flex: 1` for projected messages with a trailing icon.
- The emoji picker's `shortcuts` input accepts labeled icon choices. Search uses the full
  collection. Omit the shortcuts to keep the complete picker visible from the start.
- Set `[showOnHover]="false"` on `ngs-scrollbar-area` to keep an auto-hidden scrollbar
  hidden when the pointer enters the area. Scrolling still reveals the thumb.
- Set `WhiteboardElement.cornerRadius` in canvas pixels for rectangles and notes.
  Set `fontWeight` on a text element to use the same numeric weight on the canvas and
  during editing. The document saves and restores both settings.
- Use `--ngs-builder-canvas-padding` for the inner spacing of the visual builder canvas.
- For a tiled `ngs-digit-roller`, set `[highlightedPlace]="1"` to emphasize the tens
  digit. Positions start at zero for units and ignore grouping separators.
- The revenue example uses `xScale="linear"` on `ngs-mchart-line` with a numeric
  `xAccessor` to preserve unequal intervals. The default point scale spaces categories
  evenly. Bind `[yDomain]="[0, 100]"` to keep percentage charts on a fixed scale.
  For a filled gradient, `--ngs-mchart-area-top` and `--ngs-mchart-area-middle`
  set the top and midpoint colors in each scheme. Use
  `--ngs-mchart-line-area-gradient-middle-color` to override the midpoint on a single chart.
- On a Kanban column, hover or focus within the header to reveal the count and options.
  Both stay visible on touch devices. Tab reaches the options before the add button.
- Set `theme="aero-dark"` on `ngs-code-highlighter` for the dark code surface in
  either scheme. Use `showLineNumbers` to display the gutter. Adjust its width and
  text color with `--ngs-code-highlighter-gutter-width` and `--ngs-code-highlighter-gutter-color`.
- Status chips with a dot use logical start and end padding. Adjust
  `--ngs-status-dot-inset`, `--ngs-status-dot-gap` and `--ngs-status-end-inset`
  to control spacing without changing the height.
- The empty state uses a 96 px circular surface, a 44 px icon, a 22 px title and
  15 px supporting text. The icon and type sizes inherit from the active theme.
- Set `[initialIndex]="1"` on `ngs-carousel` to start on the second card. Indices start
  at zero. With `snapToCenter` enabled the selected slide stays centered on resize.
  Use `indexChange` to keep a separate position indicator in sync.
- The comparison slider keeps a white 3 px line and a 44 px grip on top of the
  photos in both schemes. Its drag target extends to either side of the line.
  Focus the handle with Tab. Arrow keys change its position by one percentage point,
  Page Up and Page Down move ten points, and Home and End go to the limits.
- Keyboard hints use a 28 px height, a minimum width of 30 px and an 8 px radius.
  Override `--ngs-kbd-min-width` for wider labels. The command field uses 48 px for Esc.
- Primary buttons drop the shadow on hover and press. The focus outline is 2 px
  wide with a 3 px gap controlled by `--ngs-button-focus-offset`.
- `--ngs-avatar-group-ring` adds an outer surface-colored ring without resizing faces.
- On `ngs-phone-input`, use `countrySelectorPosition="end"` with a phone icon prefix to
  place the country menu arrow at the end of the field. The default inline selector
  retains the country flag. Both positions expose the same country menu.
## Shared component defaults

- Checkbox, RadioButton and SlideToggle labels use `--ngs-choice-label-size` (16 px)
  and `--ngs-choice-label-weight` (600). Their line height follows
  `--ngs-content-line-height` (1.45). Card subtitles, radio card content and
  timeline descriptions use `--ngs-caption-weight` (600).
- A radio card has a minimum height of 98 px. Project an `ngs-icon` directly into
  the card for a 23 px leading symbol. The start inset grows to 64 px when the slot
  is occupied. An icon inside the title remains inline.
- Disabled fields use `--ngs-field-disabled-value-color` for the value and the
  disabled state color for icons. `--ngs-field-disabled-overlay` applies a 40%
  surface tint across the field. The external label stays outside this layer.
  Forced colors disable the tint.
- `--ngs-field-infix-flex` defaults to 1. Set it to
  `0 1 auto` with a content-sized input and zero affix gap for a unit that follows
  the typed value, as in the opacity field.
- CodeHighlighter defaults to `aero-dark` in both schemes. The panel radius is 17 px.
  Use `--ngs-code-panel-bg`, `--ngs-code-panel-title`, `--ngs-code-panel-divider`
  and `--ngs-code-panel-muted` for the surface and secondary colors. An explicit
  `theme="github-light"` restores the previous syntax theme.
- Inside `ngs-expand.inline-action`, wrap each summary line in a span marked
  `ngsExpandLine` for stepped preview colors. The second line uses
  `--ngs-expand-preview-secondary` and later lines use `--ngs-expand-preview-muted`.
  Expanding restores the text color. Unstructured content retains a continuous fade.
- Thirteen common Fluent control icons ship with the registry. A registered Iconify
  definition takes precedence. The docs load the remaining example icons in a
  separate chunk. Run `npm run generate:icons` to refresh the local subset after
  changing icon names. Other consumer icons continue to use the Iconify loader.

## Table geometry and interaction states

- Table and DataView use `--ngs-table-header-radius` (13 px) on both ends of the
  header. `--ngs-table-header-divider` defaults to `none`. The DataView body starts
  `--ngs-data-view-header-gap` (6 px) below the header.
- DataView uses a fixed `rowHeight` for rendering and virtual scrolling. Set it on
  individual grids with taller content. Sales pipeline uses `rowHeight="86"` for
  two lines of deal details alongside an avatar.
- A 60 px selection column centers the 20 px checkbox. Set `aria-selected` on a Table
  row when its checkbox changes. Selected cells draw a continuous fill with rounded
  outer corners. The adjacent dividers become transparent without changing row height.
- The outline on an outlined button is centered on the edge. The transparent frame
  reserves one pixel of layout space. `--ngs-button-outlined-half-stroke` controls each
  half of the stroke. Forced colors use a visible system border.
- The normal field is borderless at rest. At standard pixel density the browser rounds
  each half of the focus stroke up to a CSS pixel. Higher densities retain the fractional
  stroke. Neither focus nor validation changes the control dimensions.
- Alert content fills the space between the thumbnail and actions so a full-width
  disclosure button can align its trailing icon to the edge.
- DigitRoller tiles clip the animation inside the tile and retain an opaque background.
  `--ngs-digit-roller-tile-optical-offset` adjusts the glyph baseline independently of
  the rolling distance. Its default is 1 px for a 32 px font.

## Alignment and selection

- An icon-only RailNavItem collapses the unused label slot. An item with a label
  retains the configured gap between the icon and the text.
- The two halves of a RadioCard outline use the same radius as the card. The
  selected state uses `--ngs-choice-card-stroke`, split across the frame.
  On a standard-density display each half rounds up to a pixel. Forced colors
  retain system borders and keyboard focus is independent of selection.
- DataView draws the divider at the start of the next row. The outer panes use
  `--ngs-data-view-divider-inset` (18 px). Both sides of a selection stay clear.
  NotificationList uses `--ngs-notification-divider-start` (58 px) and
  `--ngs-notification-divider-end` (2 px) to align separators with message text.
- VisualBuilder uses `--ngs-builder-padding` and `--ngs-builder-canvas-radius`
  for the workspace. The selection outline and handles share
  `--ngs-builder-selection-inset`. The outline uses
  `--ngs-builder-selection-stroke` (1.5 px) and leaves the control size unchanged.
- ColorSwitcher swatches have no inset shadow by default. Use
  `--ngs-brand-colors-color-shadow` to customize their edge.
