import { catalogGroups } from './component-catalog';

export interface DocsNavItem {
  type: 'heading' | 'link' | 'group';
  name: string;
  pageTitle?: string;
  key?: string;
  icon?: string;
  link?: string;
  pageCount?: number;
  children?: DocsNavItem[];
  sections?: DocsNavItem[];
}

export function link(name: string, path: string, icon?: string): DocsNavItem {
  return { type: 'link', name, link: path, key: path, icon };
}

// Use the catalog for titles and URLs, keeping the sidebar hierarchy independent of Overview filters.
const pages = new Map(catalogGroups.flatMap(group => group.items).map(item =>
  [item.id, link(item.title, item.path, item.icon)] as const
));
pages.set('filter-select', link('Filter Select', '/forms/filter-select', 'lucide:list-filter'));
pages.set('typed-signature-pad', link('Typed Signature Pad', '/components/typed-signature-pad', 'lucide:signature'));
pages.set('line-chart', link('Line Chart', '/micro-charts/line-chart'));
pages.set('bar-chart', link('Bar Chart', '/micro-charts/bar-chart'));
pages.set('pie-chart', link('Pie Chart', '/micro-charts/pie-chart'));

function page(id: string): DocsNavItem {
  const item = pages.get(id);
  if (!item) throw new Error(`Unknown sidebar page: ${id}`);
  return id === 'micro-chart' ? { ...item, name: 'Overview', pageTitle: item.name } : item;
}

function group(name: string, icon: string, contents: string[] | Record<string, string[]>): DocsNavItem {
  if (Array.isArray(contents)) {
    return { type: 'group', name, icon, children: contents.map(page), pageCount: contents.length };
  }

  const sections = Object.entries(contents).map(([name, ids]) => ({
    type: 'group' as const, name, children: ids.map(page)
  }));
  // Route activation and search use the same link objects as the nested menu.
  const children = sections.flatMap(section => section.children);
  return { type: 'group', name, icon, sections, children, pageCount: children.length };
}

export const componentNavigation = [
  group('Forms', 'lucide:text-cursor-input', {
    'Buttons': ['button', 'button-toggle'],
    'Inputs & validation': [
      'form-field', 'input', 'number-input', 'phone-input', 'pin-input', 'input-mask', 'input-validator', 'password-strength'
    ],
    'Selects': ['select', 'option', 'autocomplete', 'tree-select', 'filter-select', 'country-select', 'currency-select'],
    'Choices & pickers': [
      'checkbox', 'radio', 'radio-card', 'slide-toggle', 'segmented', 'slider', 'color-picker', 'color-switcher'
    ]
  }),
  group('Date & time', 'lucide:calendar-clock', [
    'calendar', 'datepicker', 'timepicker', 'date-format-select', 'timezone-select', 'events'
  ]),
  group('Actions', 'lucide:mouse-pointer-click', ['toolbar', 'menu', 'command-bar', 'kbd']),
  group('Data display', 'lucide:table-2', {
    'Tables & lists': ['table', 'sort', 'paginator', 'filter-builder', 'list', 'tree', 'timeline'],
    'Metrics': ['gauge', 'digit-roller'],
    'Labels & identity': ['avatar', 'badge', 'chips'],
    'Cards': ['card', 'card-overlay']
  }),
  group('Micro Chart', 'lucide:chart-no-axes-column', ['micro-chart', 'line-chart', 'bar-chart', 'pie-chart']),
  group('Navigation', 'lucide:compass', {
    'Menus & links': ['navigation', 'breadcrumbs', 'sidebar', 'sidenav', 'rail-nav', 'scroll-spy'],
    'Tabs': ['tabs', 'tab-panel'],
    'Steps': ['stepper', 'headless-stepper', 'step-tracker']
  }),
  group('Layout', 'lucide:layout-grid', {
    'Containers': ['layout', 'grid', 'tiles', 'split', 'resizable-container', 'scrollbar-area', 'divider', 'side-panel'],
    'Disclosure': ['expansion', 'expand']
  }),
  group('Feedback', 'lucide:bell', {
    'Messages & states': ['alert', 'announcement', 'snack-bar', 'notifications', 'incidents', 'action-required', 'empty-state'],
    'Loading & progress': [
      'progress-bar', 'spinner', 'page-loading-bar', 'block-loader', 'screen-loader', 'skeleton', 'splash-screen'
    ]
  }),
  group('Overlays', 'lucide:layers', {
    'Dialogs & panels': ['dialog', 'confirm', 'drawer', 'bottom-sheet', 'overlay'],
    'Hints & notices': ['popover', 'tooltip', 'guided-tour', 'cookie-popup']
  }),
  group('Content & media', 'lucide:images', {
    'Text & code': ['inline-text-edit', 'comment-editor', 'emoji-picker', 'code-highlighter', 'marquee'],
    'Files': ['upload', 'file-type'],
    'Images & video': [
      'image-viewer', 'image-zoom-viewer', 'video-viewer', 'image-placeholder', 'carousel', 'comparison-slider',
      'crop', 'image-resizer', 'thumbnail-maker'
    ],
    'Drawing & signatures': ['visual-builder', 'whiteboard', 'signature-pad', 'typed-signature-pad']
  }),
  group('UI basics', 'lucide:shapes', ['core', 'color-scheme', 'icon', 'logo'])
];
