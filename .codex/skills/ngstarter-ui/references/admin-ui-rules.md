# Admin UI Rules

## Shell

- Build admin viewport shells as `ngs-layout[root]` > `ngs-layout-content` > `ngs-sidenav-container` > `ngs-sidenav` + `ngs-sidenav-content` > `ngs-layout`.
- Direct children of `ngs-layout` must be layout region components only.
- Put compact primary app navigation inside `ngs-sidenav` with `ngs-sidebar` and `ngs-sidebar-nav`.
- Do not use `ngs-navigation` for the primary admin app rail.
- Use non-root `Layout` for local workspaces; only the root layout owns viewport sizing.
- Put workspace headers in `ngs-layout-header`, scrollable bodies in `ngs-layout-content`, and persistent right columns in `ngs-layout-aside`.

## Scroll Regions

- Let `ngs-layout-content` own the workspace scroll region.
- Put `<ngs-scrollbar-area [absolute]="true">` inside sized `ngs-layout-content` regions and move padding to an inner element.
- For flex children such as chat messages, wrap the scrollbar area in a relative `min-height: 0; flex: 1` shell.

## Forms

- Use one `ngs-form-field` for one form control.
- Use `input[ngsInput]`, `textarea[ngsInput]`, `ngs-select`, autocomplete, date/time, phone, number, slider, color, masked, or other NgStarter controls instead of plain inputs.
- Do not wrap checkbox, radio, button, or toggle controls in `ngs-form-field` when they have their own label pattern.
- Header, toolbar, and compact filter fields may omit visible `ngs-label` when placeholder text or aria context is clear.

## Styling

- Use Tailwind utility classes in templates for layout, responsive behavior, sizing, spacing, flex, grid, and alignment.
- Start local SCSS files that use Tailwind tokens with `@reference "tailwindcss";`.
- In component SCSS, use `:host` for declarations on the host element and its states. Put template element rules outside the host block. Use a host-qualified selector when the rule depends on the host state, context, or DOM relationship, or needs a local anchor for `::ng-deep`.
- Override NgStarter components through selectors such as `ngs-card`, `ngs-form-field`, `table[ngs-table]`, `button[ngsButton]`, and `button[ngsIconButton]`.
- Do not restyle NgStarter components through wrapper-only classes when a component selector or token fits.
- Do not put visual styling in templates with `[style.*]`, `[attr.style]`, `[ngStyle]`, or inline `style`.
- Do not use reusable arbitrary color utilities such as `bg-[var(...)]`, `text-[var(...)]`, `border-[var(...)]`, or `text-[#...]` in admin templates.

## Verification

- Before finishing admin UI changes, run `npm run verify:admin:components` when that script exists.
- Scan changed templates for plain inputs, plain tables, manual role grids, custom pills/chips/avatars/menus/popovers, inline styles, arbitrary color utilities, and scrollable regions without `ngs-scrollbar-area`.
