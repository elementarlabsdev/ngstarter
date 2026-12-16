import { afterNextRender, Component, computed, signal, effect, inject, untracked, model, OnInit, ChangeDetectionStrategy, viewChild } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';
import { PageLoadingBar } from '@ngstarter-ui/components/page-loading-bar';
import {
  AnalyticsService, SoundEffectDirective, ThemeManagerService,
} from '@ngstarter-ui/components/core';
import { AnnouncementGlobal } from '@ngstarter-ui/components/announcement';
import { IncidentsContainer } from '@ngstarter-ui/components/incidents';
import { LayoutContent, Layout, LayoutTopbar, LayoutHeader } from '@ngstarter-ui/components/layout';
import { Icon } from '@ngstarter-ui/components/icon';
import { Tooltip } from '@ngstarter-ui/components/tooltip';
import { Logo } from '@ngstarter-ui/components/logo';
import { SplashScreen } from '@ngstarter-ui/components/splash-screen';
import {
  ColorScheme,
  ColorSchemeDarkDirective,
  ColorSchemeLightDirective,
  ColorSchemeSwitcher,
} from '@ngstarter-ui/components/color-scheme';
import { FormField, IconPrefix } from '@ngstarter-ui/components/form-field';
import { Input } from '@ngstarter-ui/components/input';
import { Button } from '@ngstarter-ui/components/button';
import {
  Sidenav,
  SidenavContainer,
  SidenavContent,
  SidenavExpanded
} from '@ngstarter-ui/components/sidenav';

import { v7 as uuid } from 'uuid';
import {
  SidebarBody,
  Sidebar,
  SidebarHeader,
  SidebarNav, SidebarNavGroup, SidebarNavGroupMenu, SidebarNavGroupToggle,
  SidebarNavGroupToggleIconDirective, SidebarHeading, SidebarNavItem,
  SidebarNavItemDefDirective,
  SidebarNavItemIconDirective
} from '@ngstarter-ui/components/sidebar';
import { Location } from '@angular/common';
import './navigation/lucide-icons';
import { catalogGroups } from './navigation/component-catalog';
import { ScrollbarArea } from '@ngstarter-ui/components/scrollbar-area';
import {
  Toolbar,
  ToolbarItem,
  ToolbarNav,
  ToolbarNavLink,
  ToolbarSpacer
} from '@ngstarter-ui/components/toolbar';
import { DocsNavigationService } from './navigation/docs-navigation.service';

interface DocsNavItem {
  type: 'heading' | 'link' | 'group';
  name: string;
  key?: string;
  icon?: string;
  link?: string;
  children?: DocsNavItem[];
  sections?: DocsNavItem[];
}

const navItemNameCollator = new Intl.Collator(undefined, { sensitivity: 'base' });

function compareDocsNavItemsByName(a: DocsNavItem, b: DocsNavItem): number {
  if (a.name === 'Overview' && b.name !== 'Overview') {
    return -1;
  }

  if (b.name === 'Overview' && a.name !== 'Overview') {
    return 1;
  }

  return navItemNameCollator.compare(a.name, b.name);
}

function sortDocsNavItem(item: DocsNavItem): DocsNavItem {
  if (!item.children?.length) {
    return item;
  }

  return {
    ...item,
    children: item.children.map(sortDocsNavItem).sort(compareDocsNavItemsByName)
  };
}

function link(name: string, path: string, icon?: string): DocsNavItem {
  return { type: 'link', name, link: path, key: path, icon };
}

function formSections(items: DocsNavItem[]): DocsNavItem[] {
  const remaining = new Map(items.map(item => [item.name, item]));
  const sections: DocsNavItem[] = [];
  const add = (name: string, names: string[]) => {
    const children: DocsNavItem[] = [];
    for (const title of names) {
      const item = remaining.get(title);
      if (item) {
        children.push(item);
        remaining.delete(title);
      }
    }
    if (children.length) sections.push({ type: 'group', name, children });
  };
  add('Selection', ['Autocomplete', 'Select', 'Tree Select', 'Option', 'Country Select', 'Currency Select', 'Timezone Select', 'Filter Select']);
  add('Text inputs', ['Input', 'Number Input', 'Phone Input', 'Pin Input', 'Input Mask', 'Inline Text Edit']);
  add('Date & time', ['Calendar', 'Datepicker', 'Timepicker', 'Date Format Select']);
  add('Editors', ['Code Highlighter', 'Comment Editor', 'Color Picker']);
  add('Other controls', [...remaining.keys()]);
  return sections;
}

function componentNavigation(): DocsNavItem[] {
  return catalogGroups.map(group => {
    const children = group.items
      .filter(item => !item.path.startsWith('/libraries/') || item.id === 'visual-builder')
      .map(item => link(item.title, item.path, item.icon));
    if (group.category === 'Forms') {
      children.push(link('Filter Select', '/forms/filter-select', 'lucide:list-filter'));
    }
    if (group.category === 'Layout') {
      children.push(link('Typed Signature Pad', '/components/typed-signature-pad', 'lucide:signature'));
    }
    if (group.category === 'Data') {
      children.push(link('Line Chart', '/micro-charts/line-chart'), link('Bar Chart', '/micro-charts/bar-chart'),
        link('Pie Chart', '/micro-charts/pie-chart'));
    }
    children.sort(compareDocsNavItemsByName);
    return {
      type: 'group', name: group.label, icon: group.icon, children,
      sections: group.category === 'Forms' ? formSections(children) : undefined,
    };
  });
}

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    PageLoadingBar,
    AnnouncementGlobal,
    IncidentsContainer,
    LayoutContent,
    Layout,
    LayoutTopbar,
    Icon,
    Tooltip,
    RouterLink,
    Logo,
    ColorSchemeSwitcher,
    ColorSchemeLightDirective,
    ColorSchemeDarkDirective,
    SoundEffectDirective,
    Button, FormField, IconPrefix, Input,
    Sidenav,
    SidenavContainer,
    SidenavContent,

    LayoutHeader,

    SidebarBody,
    Sidebar,
    SidebarHeader,
    SidebarNav,
    SidebarNavGroup,
    SidebarNavGroupMenu,
    SidebarNavGroupToggle,
    SidebarNavGroupToggleIconDirective,
    SidebarHeading,
    SidebarNavItem,
    SidebarNavItemDefDirective,
    SidebarNavItemIconDirective,
    ScrollbarArea,
    SidenavExpanded,
    SplashScreen,
    Toolbar,
    ToolbarSpacer,
    ToolbarItem,
    ToolbarNav,
    ToolbarNavLink,
    // SplashScreen,
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  private _analyticsService = inject(AnalyticsService);
  private _router = inject(Router);
  private readonly docsNavigation = inject(DocsNavigationService);

  router = inject(Router);
  location = inject(Location);
  readonly docsSidenav = viewChild(Sidenav);
  private readonly themeManager = inject(ThemeManagerService);
  private readonly docsPath = toSignal(this.router.events.pipe(
    filter((event): event is NavigationEnd => event instanceof NavigationEnd),
    map(event => event.urlAfterRedirects),
    // Resolve the chrome before hydration; the route outlet always stays in one place.
    startWith(this.location.path()),
    map(url => url.split(/[?#]/)[0] || '/'),
  ), { initialValue: '/' });
  protected readonly overview = computed(() => this.docsPath() === '/');
  protected readonly standaloneDemo = computed(() =>
    this.docsPath() === '/components/whiteboard/demo'
  );
  sidebarExpanded = model(true);
  opened = model(true);

  private readonly libraries = ([
    {
      key: 'kanban-board',
      icon: 'lucide:columns-3',
      type: 'group',
      name: 'Kanban Board',
      children: [
        {
          key: uuid(),
          type: 'link',
          name: 'Overview',
          link: '/libraries/kanban-board/overview'
        },
        {
          key: uuid(),
          type: 'link',
          name: 'Basic Example',
          link: '/libraries/kanban-board/basic-example'
        },
      ]
    },
    {
      key: 'image-designer',
      icon: 'lucide:image',
      type: 'group',
      name: 'Image Designer',
      children: [
        {
          key: uuid(),
          type: 'link',
          name: 'Overview',
          link: '/libraries/image-designer/overview'
        },
        {
          key: uuid(),
          type: 'link',
          name: 'Basic Example',
          link: '/libraries/image-designer/basic-example'
        },
      ]
    },
    {
      key: 'form-builder',
      icon: 'lucide:clipboard-list',
      type: 'group',
      name: 'Form Builder',
      children: [
        {
          key: uuid(),
          type: 'link',
          name: 'Overview',
          link: '/libraries/form-builder'
        },
        {
          key: uuid(),
          type: 'link',
          name: 'Form Builder',
          link: '/libraries/form-builder/form-builder'
        },
        {
          key: uuid(),
          type: 'link',
          name: 'Form Renderer',
          link: '/libraries/form-builder/form-renderer'
        },
        {
          key: uuid(),
          type: 'link',
          name: 'Api',
          link: '/libraries/form-builder/api'
        },
        {
          key: uuid(),
          type: 'link',
          name: 'External Renderer Flow',
          link: '/libraries/form-builder/external-renderer-flow'
        },
      ]
    },
    {
      key: 'pdf-viewer',
      icon: 'lucide:file-text',
      type: 'group',
      name: 'PDF Viewer',
      children: [
        {
          key: uuid(),
          type: 'link',
          name: 'Overview',
          link: '/libraries/pdf-viewer'
        },
        {
          key: uuid(),
          type: 'link',
          name: 'Api',
          link: '/libraries/pdf-viewer/api'
        },
        {
          key: uuid(),
          type: 'link',
          name: 'Basic Example',
          link: '/libraries/pdf-viewer/basic-example'
        },
      ]
    },
    {
      key: 'pdf-builder',
      icon: 'lucide:files',
      type: 'group',
      name: 'PDF Builder',
      children: [
        {
          key: uuid(),
          type: 'link',
          name: 'Overview',
          link: '/libraries/pdf-builder/overview'
        },
        {
          key: uuid(),
          type: 'link',
          name: 'Basic Example',
          link: '/libraries/pdf-builder/basic-example'
        },
      ]
    },
    {
      key: 'pdf-signer',
      icon: 'lucide:signature',
      type: 'group',
      name: 'PDF Signer',
      children: [
        {
          key: uuid(),
          type: 'link',
          name: 'Overview',
          link: '/libraries/pdf-signer/overview'
        },
        {
          key: uuid(),
          type: 'link',
          name: 'Basic Example',
          link: '/libraries/pdf-signer/basic-example'
        },
      ]
    },
    {
      key: 'video-player',
      icon: 'lucide:film',
      type: 'group',
      name: 'Video Player',
      children: [
        {
          key: uuid(),
          type: 'link',
          name: 'Overview',
          link: '/libraries/video-player/overview'
        },
        {
          key: uuid(),
          type: 'link',
          name: 'Basic Example',
          link: '/libraries/video-player/basic-example'
        },
        {
          key: uuid(),
          type: 'link',
          name: 'Minimal Example',
          link: '/libraries/video-player/minimal-example'
        },
        {
          key: uuid(),
          type: 'link',
          name: 'Carousel Example',
          link: '/libraries/video-player/carousel-example'
        },
      ]
    },
    {
      key: 'content-editor',
      icon: 'lucide:file-pen-line',
      type: 'group',
      name: 'Content Editor',
      children: [
        {
          key: uuid(),
          type: 'link',
          name: 'Overview',
          link: '/libraries/content-editor/overview'
        },
        {
          key: uuid(),
          type: 'link',
          name: 'Content Editor Builder',
          link: '/libraries/content-editor/content-builder'
        },
        {
          key: uuid(),
          type: 'link',
          name: 'Content Editor Renderer API',
          link: '/libraries/content-editor/content-editor-renderer-api'
        },
        {
          key: uuid(),
          type: 'link',
          name: 'Block Format & Import',
          link: '/libraries/content-editor/block-format'
        },
      ]
    },
    {
      key: 'headless-editor',
      icon: 'lucide:code',
      type: 'group',
      name: 'Headless Editor',
      children: [
        { key: uuid(), type: 'link', name: 'Overview', link: '/libraries/headless-editor' },
        { key: uuid(), type: 'link', name: 'Getting Started', link: '/libraries/headless-editor/getting-started' },
        { key: uuid(), type: 'link', name: 'Document Model', link: '/libraries/headless-editor/document-model' },
        { key: uuid(), type: 'link', name: 'Surface and Input', link: '/libraries/headless-editor/surface' },
        { key: uuid(), type: 'link', name: 'Commands and Toolbar', link: '/libraries/headless-editor/commands' },
        { key: uuid(), type: 'link', name: 'Marks and Formatting', link: '/libraries/headless-editor/marks' },
        { key: uuid(), type: 'link', name: 'Blocks', link: '/libraries/headless-editor/blocks' },
        { key: uuid(), type: 'link', name: 'Component Blocks', link: '/libraries/headless-editor/component-blocks' },
        { key: uuid(), type: 'link', name: 'Tables', link: '/libraries/headless-editor/tables' },
        { key: uuid(), type: 'link', name: 'Plugins', link: '/libraries/headless-editor/plugins' },
        { key: uuid(), type: 'link', name: 'Mentions', link: '/libraries/headless-editor/mentions' },
        { key: uuid(), type: 'link', name: 'Selection and History', link: '/libraries/headless-editor/selection-history' },
        { key: uuid(), type: 'link', name: 'Forms and Serialization', link: '/libraries/headless-editor/serialization' },
        { key: uuid(), type: 'link', name: 'Api', link: '/libraries/headless-editor/api' },
      ]
    },
    {
      key: 'data-view',
      icon: 'lucide:table-2',
      type: 'group',
      name: 'Data View',
      children: [
        { key: uuid(), type: 'link', name: 'Large Datasets', link: '/libraries/data-view/large-datasets' },
        { key: uuid(), type: 'link', name: 'Workflows', link: '/libraries/data-view/workflows' },
        {
          key: uuid(),
          type: 'link',
          name: 'Overview',
          link: '/libraries/data-view'
        },
        {
          key: uuid(),
          type: 'link',
          name: 'Basic',
          link: '/libraries/data-view/basic-dataview'
        },
        {
          key: uuid(),
          type: 'link',
          name: 'DataView Layout',
          link: '/libraries/data-view/dataview-layout'
        },
        {
          key: uuid(),
          type: 'link',
          name: 'With selection',
          link: '/libraries/data-view/with-selection'
        },
        {
          key: uuid(),
          type: 'link',
          name: 'Row click selection',
          link: '/libraries/data-view/row-click-selection'
        },
        {
          key: uuid(),
          type: 'link',
          name: 'With pagination',
          link: '/libraries/data-view/with-pagination'
        },
        {
          key: uuid(),
          type: 'link',
          name: 'Embedded',
          link: '/libraries/data-view/embedded'
        },
        {
          key: uuid(),
          type: 'link',
          name: 'With sorting',
          link: '/libraries/data-view/with-sorting'
        },
        {
          key: uuid(),
          type: 'link',
          name: 'Resizable columns',
          link: '/libraries/data-view/resizable-columns'
        },
        {
          key: uuid(),
          type: 'link',
          name: 'Column settings',
          link: '/libraries/data-view/column-settings'
        },
        {
          key: uuid(),
          type: 'link',
          name: 'Column pinning',
          link: '/libraries/data-view/column-pinning'
        },
        {
          key: uuid(),
          type: 'link',
          name: 'Pinning and pagination',
          link: '/libraries/data-view/pinning-pagination'
        },
        {
          key: uuid(),
          type: 'link',
          name: 'Custom cell renderers',
          link: '/libraries/data-view/custom-cell-renderers'
        },
        {
          key: uuid(),
          type: 'link',
          name: 'With action bar',
          link: '/libraries/data-view/with-action-bar'
        },
        {
          key: uuid(),
          type: 'link',
          name: 'Filter data',
          link: '/libraries/data-view/filter-data'
        },
        {
          key: uuid(),
          type: 'link',
          name: 'Loading state',
          link: '/libraries/data-view/loading-state'
        },
        {
          key: uuid(),
          type: 'link',
          name: 'Sticky columns',
          link: '/libraries/data-view/sticky-columns'
        },
        {
          key: uuid(),
          type: 'link',
          name: 'Server side',
          link: '/libraries/data-view/server-side'
        },
        {
          key: uuid(),
          type: 'link',
          name: 'Server side (empty state)',
          link: '/libraries/data-view/server-side-empty-state'
        },
        {
          key: uuid(),
          type: 'link',
          name: 'Custom empty state',
          link: '/libraries/data-view/custom-empty-state'
        },
        {
          key: uuid(),
          type: 'link',
          name: 'Refresh',
          link: '/libraries/data-view/refresh'
        },
      ]
    },
  ] satisfies DocsNavItem[]).map(sortDocsNavItem).sort(compareDocsNavItemsByName);

  readonly navItems: DocsNavItem[] = [
    { type: 'heading', name: 'Getting started' },
    link('Overview', '/', 'lucide:layout-grid'),
    link('Installation', '/installation', 'lucide:download'),
    { type: 'heading', name: 'Foundations' },
    link('Colors', '/theme/colors', 'lucide:swatch-book'),
    link('Typography', '/theme/typography', 'lucide:type'),
    link('Playground', '/theme/playground', 'lucide:sliders-horizontal'),
    { type: 'heading', name: 'Components' },
    ...componentNavigation(),
    { type: 'heading', name: 'Libraries' },
    ...this.libraries
  ];
  private readonly navItemLinks = this.navItems.flatMap(item => item.children ?? [item]);
  readonly menuQuery = signal('');
  readonly menuItems = computed(() => {
    const query = this.menuQuery().trim().toLowerCase();
    if (!query) return this.navItems;
    return this.navItems.flatMap(item => {
      if (item.type === 'heading') return [];
      if (!item.children) return item.name.toLowerCase().includes(query) ? [item] : [];
      return item.children
        .filter(child => (item.name + ' ' + child.name).toLowerCase().includes(query))
        .map(child => ({ ...child, name: item.name + ' / ' + child.name, icon: child.icon ?? item.icon }));
    });
  });
  readonly openSections = signal(new Set<string>());

  activateGroup(event: Event) {
    event.preventDefault();
    if (event.currentTarget instanceof HTMLElement) event.currentTarget.click();
  }

  toggleSection(name: string) {
    const next = new Set(this.openSections());
    if (!next.delete(name)) next.add(name);
    this.openSections.set(next);
  }

  activeTitle = 'Overview';
  activeKey: null | string = null;

  private _activateLink() {
    const currentPath = this.location.path().split(/[?#]/)[0] || '/';
    const exactActiveLink = this.navItemLinks.find(navItem => navItem.link === currentPath);
    const activeLink = exactActiveLink ?? this.navItemLinks
      .filter(navItem => navItem.link && navItem.link !== '/' && currentPath.startsWith(`${navItem.link}/`))
      .sort((a, b) => (b.link?.length ?? 0) - (a.link?.length ?? 0))[0];

    this.activeKey = activeLink?.key ?? null;
    this.menuQuery.set('');
    const section = this.navItems.flatMap(item => item.sections ?? [])
      .find(group => activeLink && group.children?.includes(activeLink));
    this.openSections.set(new Set(section ? [section.name] : []));
    this.activeTitle = activeLink?.name ?? 'Documentation';
  }

  constructor() {
    // Theme previews belong to the playground. Keep its saved choice and the global color scheme.
    let previewTheme = this.themeManager.theme();
    effect(onCleanup => {
      const playground = this.docsPath() === '/theme/playground';
      this.themeManager.setTheme(playground ? previewTheme : 'default', false);
      if (playground) {
        onCleanup(() => { previewTheme = untracked(this.themeManager.theme); });
      }
    });
    this.docsNavigation.registerNavItems(this.navItems);

    afterNextRender(() => {
      this._router.events
        .pipe(
          filter((event): event is NavigationEnd => event instanceof NavigationEnd)
        )
        .subscribe((event) => {
          if (event.urlAfterRedirects.includes('#')) {
            return;
          }

          requestAnimationFrame(() => this.scrollPageToTop());
        })
      ;
    });
  }

  ngOnInit(): void {
    this._analyticsService.trackPageViews();
    this._activateLink();
    this.router.events
      .pipe(
        filter(event => event instanceof NavigationEnd)
      )
      .subscribe(() => {
        this._activateLink();
        const sidenav = this.docsSidenav();
        if (sidenav?.isMobile()) void sidenav.close();
      })
    ;
  }

  onColorSchemeChanged(colorScheme: ColorScheme) {
    console.log('color scheme: ', colorScheme);
    // save this color to backend
  }

  toggleSidebar() {
    const sidebar = this.docsSidenav();
    if (sidebar?.isMobile() || !this.opened()) {
      void sidebar?.toggle();
    } else {
      this.sidebarExpanded.update(value => !value);
    }
  }

  private scrollPageToTop(): void {
    const targets = new Set<HTMLElement>();
    const scrollingElement = document.scrollingElement;

    if (scrollingElement instanceof HTMLElement) {
      targets.add(scrollingElement);
    }

    document
      .querySelectorAll<HTMLElement>('ngs-sidenav-content, ngs-layout-content, .ngs-sidenav-content, .ngs-layout-content')
      .forEach((element) => targets.add(element));

    for (const target of targets) {
      target.scrollTo({
        top: 0,
        left: 0,
        behavior: 'auto'
      });
      target.scrollTop = 0;
    }

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'auto'
    });
  }
}
