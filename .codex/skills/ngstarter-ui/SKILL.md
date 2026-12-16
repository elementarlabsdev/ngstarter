---
name: ngstarter-ui
description: Use when building Angular UI with NgStarter UI, @ngstarter-ui/components, admin dashboards, admin panels, forms, tables, data views, layouts, sidebars, panels, dialogs, menus, popovers, or when converting screenshots and mockups into Angular UI composed from NgStarter components.
---

# NgStarter UI

Use NgStarter UI components before custom HTML primitives when a matching component exists.

## Workflow

1. Read the workspace `AGENTS.md` if it exists.
2. For admin pages, dashboards, screenshots, or app shells, read `references/admin-ui-rules.md`.
3. For component selection, imports, selectors, and examples, read `references/component-map.md`.
4. If available, inspect `node_modules/@ngstarter-ui/components/ai/component-registry.json` for exact generated metadata.
5. Import public APIs only from secondary entry points: `@ngstarter-ui/components/<component>`.
6. Prefer standalone Angular APIs: `inject()`, `signal()`, `computed()`, `input()`, `output()`, `model()`, Angular control flow, and `ChangeDetectionStrategy.OnPush`.

## Core Rules

- Compose UI from NgStarter components before writing custom primitives.
- Use `DataView` for operational datasets, rich grids, records with actions, sorting, selection, search, pagination, column sizing, or server-driven data.
- Use `Table` only for static, read-only template tables.
- Use one `ngs-form-field` per form control; do not use it as a generic layout wrapper.
- Use `ngs-scrollbar-area` for scrollable admin regions inside panels, sidebars, inspectors, and chat/message areas.
- Keep layout, spacing, sizing, flex/grid, and responsive behavior in Tailwind utility classes.
- Keep reusable visual styling, component token overrides, and `--ngs-*` customizations in SCSS.
- Do not use inline visual styles, `[ngStyle]`, arbitrary color utilities, custom pills/chips, plain inputs, plain tables, or manual ARIA data grids when NgStarter has a component.
