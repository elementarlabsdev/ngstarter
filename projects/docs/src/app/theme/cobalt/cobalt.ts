import { AeroOverlays } from '../aero-overlays/aero-overlays';
import { AeroContent } from '../aero-content/aero-content';
import { AeroSystem } from '../aero-system/aero-system';
import { AeroMedia } from '../aero-media/aero-media';
import { AeroBuilders } from '../aero-builders/aero-builders';
import { AeroEditors } from '../aero-editors/aero-editors';
import { AeroReporting } from '../aero-reporting/aero-reporting';
import { AeroFeedback } from '../aero-feedback/aero-feedback';
import { AeroNavigation } from '../aero-navigation/aero-navigation';
import { AeroData } from '../aero-data/aero-data';
import { AeroPickers } from '../aero-pickers/aero-pickers';
import { AeroControls } from '../aero-controls/aero-controls';
import { AeroFields } from '../aero-fields/aero-fields';
import '../aero-icons';
import { AeroOverview } from '../aero-overview/aero-overview';
import { AeroGallery } from '../aero-gallery/aero-gallery';
import { httpResource } from '@angular/common/http';
import { CatalogEntry, CobaltCatalog } from '../cobalt-catalog/cobalt-catalog';
import { toSignal } from '@angular/core/rxjs-interop';
import { CobaltFoundations } from '../cobalt-foundations/cobalt-foundations';
import { CobaltBoard } from '../cobalt-board/cobalt-board';
import { CurrencyPipe, NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
  TemplateRef,
  viewChild,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Avatar, AvatarGroup, AvatarMore } from '@ngstarter-ui/components/avatar';
import { Button } from '@ngstarter-ui/components/button';
import {
  Card,
  CardHeader,
  CardTitle,
  CardAside,
  CardContent,
  CardFooter,
} from '@ngstarter-ui/components/card';
import { Checkbox } from '@ngstarter-ui/components/checkbox';
import { Chip } from '@ngstarter-ui/components/chips';
import { bindNgsOverlayTheme } from '@ngstarter-ui/components/core';
import {
  Dialog,
  DialogActions,
  DialogClose,
  DialogContent,
  DialogTitle,
} from '@ngstarter-ui/components/dialog';
import { EmptyState, EmptyStateTitle } from '@ngstarter-ui/components/empty-state';
import { FormField, IconPrefix, Label } from '@ngstarter-ui/components/form-field';
import { Icon } from '@ngstarter-ui/components/icon';
import { Input } from '@ngstarter-ui/components/input';
import {
  List,
  ListItem,
  ListItemAvatar,
  ListItemLine,
  ListItemMeta,
  ListItemTitle,
} from '@ngstarter-ui/components/list';
import { Logo } from '@ngstarter-ui/components/logo';
import { Menu, MenuItem, MenuTrigger } from '@ngstarter-ui/components/menu';
import { NumberInput } from '@ngstarter-ui/components/number-input';
import { ScrollbarArea } from '@ngstarter-ui/components/scrollbar-area';
import { SlideToggle } from '@ngstarter-ui/components/slide-toggle';
import { Tab, TabGroup } from '@ngstarter-ui/components/tabs';
import { Tooltip } from '@ngstarter-ui/components/tooltip';

type Stage = 'Review' | 'Proposal' | 'Won';
interface Deal {
  name: string;
  company: string;
  amount: number;
  stage: Stage;
  image?: string;
  mine?: boolean;
  archived?: boolean;
}

const examples: Deal[] = [
  { name: 'Brand refresh', company: 'Figma', stage: 'Review', amount: 24000, image: 'figma' },
  {
    name: 'Expansion',
    company: 'Linear',
    stage: 'Proposal',
    amount: 18500,
    image: 'linear',
    mine: true,
  },
  { name: 'Onboarding', company: 'Vercel', stage: 'Won', amount: 9800, image: 'vercel' },
  {
    name: 'Renewal',
    company: 'Notion',
    stage: 'Review',
    amount: 6400,
    image: 'notion',
    mine: true,
  },
];

@Component({
  selector: 'app-cobalt',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AeroFields,
    AeroControls,
    AeroPickers,
    AeroData,
    AeroNavigation,
    AeroFeedback,
    AeroReporting,
    AeroEditors,
    AeroBuilders,
    AeroMedia,
    AeroSystem,
    AeroContent,
    AeroOverlays,
    AeroOverview,
    AeroGallery,
    Avatar,
    AvatarGroup,
    AvatarMore,
    Button,
    Card,
    CardHeader,
    CardTitle,
    CardAside,
    CardContent,
    CardFooter,
    CobaltFoundations,
    CobaltBoard,
    CobaltCatalog,
    Checkbox,
    Chip,
    CurrencyPipe,
    NgTemplateOutlet,
    DialogActions,
    DialogClose,
    DialogContent,
    DialogTitle,
    EmptyState,
    EmptyStateTitle,
    FormField,
    Icon,
    IconPrefix,
    Input,
    Label,
    List,
    ListItem,
    ListItemAvatar,
    ListItemLine,
    ListItemMeta,
    ListItemTitle,
    Logo,
    Menu,
    MenuItem,
    MenuTrigger,
    NumberInput,
    RouterLink,
    ScrollbarArea,
    SlideToggle,
    Tab,
    TabGroup,
    Tooltip,
  ],
  styleUrl: './cobalt.scss',
  templateUrl: './cobalt.html',
})
export class Cobalt {
  private readonly dialog = inject(Dialog);
  private readonly router = inject(Router);
  private readonly editor = viewChild.required<TemplateRef<unknown>>('editor');

  readonly sections = [
    { id: 'overview', label: 'Overview' },
    { id: 'tokens', label: 'Foundations' },
    { id: 'controls', label: 'Actions & selection' },
    { id: 'fields', label: 'Form fields' },
    { id: 'pickers', label: 'Pickers' },
    { id: 'data', label: 'Tables & filters' },
    { id: 'navigation', label: 'Navigation' },
    { id: 'overlays', label: 'Overlays' },
    { id: 'feedback', label: 'Feedback' },
    { id: 'reporting', label: 'Boards & reporting' },
    { id: 'editors', label: 'Editors & files' },
    { id: 'media', label: 'Media' },
    { id: 'builders', label: 'Builders & documents' },
    { id: 'system', label: 'System states' },
    { id: 'content', label: 'Content & utilities' },
    { id: 'catalog', label: 'Component index' },
    { id: 'gallery', label: 'Design gallery' },
    { id: 'deals', label: 'Cards & data' },
    { id: 'examples', label: 'More examples' },
  ];
  readonly page = computed(() => this.sections.findIndex((item) => item.id === this.section()) + 1);
  readonly exportRows = computed(() =>
    [
      'Deal,Company,Stage,Value',
      ...this.visible().map((row) =>
        [row.name, row.company, row.stage, row.amount]
          .map((value) => {
            const text = String(value).replaceAll('"', '""');
            return '"' + (/^[=+@\-\s]/.test(text) ? "'" : '') + text + '"';
          })
          .join(','),
      ),
    ].join('\n'),
  );
  private readonly params = toSignal(inject(ActivatedRoute).queryParamMap);
  readonly section = computed(
    () => this.sections.find((item) => item.id === this.params()?.get('section'))?.id ?? 'overview',
  );
  readonly heading = computed(
    () => this.sections.find((item) => item.id === this.section())!.label,
  );
  private readonly loadCatalog = signal(false);
  readonly catalog = httpResource<{ components: CatalogEntry[] }>(() =>
    this.loadCatalog() && ['catalog', 'gallery'].includes(this.section())
      ? 'ai/component-registry.json'
      : undefined,
  );
  readonly componentName = signal('button');
  readonly componentSearch = signal('');
  readonly gallerySearch = signal('');
  readonly mode = signal('light');
  readonly team = examples.slice(0, 3);
  readonly schemes = computed(() =>
    this.mode() === 'compare' ? ['light', 'dark'] : [this.mode()],
  );
  readonly tabs = ['All deals', 'Assigned to me', 'Archived'];
  readonly stages: (Stage | null)[] = [null, 'Review', 'Proposal', 'Won'];
  readonly deals = signal(examples);
  readonly tab = signal(0);
  readonly query = signal('');
  readonly stage = signal<Stage | null>(null);
  readonly selected = signal(new Set([examples[1]]));
  readonly showArchived = signal(true);
  readonly compact = signal(false);

  readonly visible = computed(() => {
    const search = this.query().toLowerCase().trim();
    return this.deals().filter(
      (deal) =>
        (!!deal.archived === (this.tab() === 2) ||
          (this.section() === 'overview' && this.tab() === 0 && this.showArchived())) &&
        (this.tab() !== 1 || deal.mine) &&
        (!this.stage() || this.stage() === deal.stage) &&
        (deal.name + ' ' + deal.company).toLowerCase().includes(search),
    );
  });

  readonly name = signal('');
  readonly company = signal('');
  readonly amount = signal<number | null | undefined>(null);

  private readonly scrollbar = viewChild.required(ScrollbarArea);

  constructor() {
    afterRenderEffect(() => {
      this.section();
      this.goTop();
    });
    afterNextRender(() => this.loadCatalog.set(true));
  }

  goTop() {
    this.scrollbar().scrollableContentRef().nativeElement.scrollTo(0, 0);
  }

  searchDeals(query: string) {
    this.query.set(query);
    this.selected.set(new Set());
  }

  filterStage(stage: Stage | null) {
    this.stage.set(stage);
    this.selected.set(new Set());
  }

  toggle(deal: Deal) {
    const next = new Set(this.selected());
    if (next.has(deal)) next.delete(deal);
    else next.add(deal);
    this.selected.set(next);
  }

  resetFilters(tab = 0) {
    this.tab.set(tab);
    this.stage.set(null);
    this.query.set('');
    this.selected.set(new Set());
  }

  moveSelected(archived: boolean) {
    this.deals.update((rows) =>
      rows.map((row) => (this.selected().has(row) ? { ...row, archived } : row)),
    );
    this.resetFilters(archived ? 2 : 0);
  }

  reset() {
    this.resetFilters();
    this.compact.set(false);
    this.showArchived.set(true);
    this.deals.set(examples);
    this.selected.set(new Set([examples[1]]));
  }

  newDeal(source: HTMLElement) {
    this.name.set('');
    this.company.set('');
    this.amount.set(null);
    const ref = this.dialog.open<unknown, unknown, boolean>(this.editor(), {
      width: '560px',
      maxWidth: '94vw',
      showCloseButton: true,
      ariaLabel: 'New deal',
      panelClass: 'cobalt-deal-editor',
    });
    // The CDK mounts the panel outside both preview scopes.
    const panel = source.ownerDocument.querySelector<HTMLElement>('.cobalt-deal-editor');
    const cleanup = panel && bindNgsOverlayTheme(source, panel);
    ref.afterClosed().subscribe((saved) => {
      cleanup?.();
      if (!saved) return;
      this.saveDraft({
        name: this.name().trim(),
        company: this.company().trim(),
        amount: this.amount()!,
      });
    });
  }

  saveDraft(draft: Pick<Deal, 'name' | 'company' | 'amount'>) {
    const deal: Deal = { ...draft, stage: 'Review', mine: true };
    this.resetFilters();
    this.deals.update((rows) => [deal, ...rows]);
    this.selected.set(new Set([deal]));
    if (!['deals', 'overview'].includes(this.section())) {
      void this.router.navigate([], { queryParams: { section: 'deals' } });
    }
  }
}
