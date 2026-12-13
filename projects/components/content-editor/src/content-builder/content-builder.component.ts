import { FormField } from '@ngstarter-ui/components/form-field';
import { Input } from '@ngstarter-ui/components/input';
import { EmptyState } from '@ngstarter-ui/components/empty-state';
import { Kbd } from '@ngstarter-ui/components/kbd';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  forwardRef,
  inject,
  input, numberAttribute, booleanAttribute,
  OnInit, OnDestroy, output, PLATFORM_ID,
  signal, computed, untracked,
  ElementRef,
  AfterViewInit, viewChild,
  effect, DestroyRef, EffectRef, runInInjectionContext, EnvironmentInjector, ChangeDetectorRef
} from '@angular/core';
import {
  CONTENT_BUILDER,
  ContentEditorBlockView,
  ContentEditorBlockDef,
  ContentEditorItemProperty,
  ContentEditorOptions,
  ContentEditorBlockInsertionTarget,
  ContentEditorTableBlockSettings,
} from '../types';
import { DOCUMENT } from '@angular/common';
import { NgsHeadlessEditor, createNgsHeadlessEditorDocument, createNgsHeadlessEditorText } from '@ngstarter-ui/components/headless-editor';
import { provideContentEditor } from '../content-editor.plugin';
import { contentEditorText, contentEditorChildCollections, contentEditorCollection, cloneContentEditorValue, replaceContentEditorCollection, contentEditorCopyBlocks, contentEditorBlockScope, contentEditorSliceText } from '../document';
import { CONTENT_EDITOR_EXTRA_BLOCK_DEFS, CONTENT_EDITOR_EXTRA_SUGGESTIONS } from '../extra-block-defs';
import { ContentEditorDraftController } from '../draft';
import { CONTENT_EDITOR_CONFIG, ContentEditorConfig, mergeContentEditorConfig } from '../config';
import { ContentEditorHtmlSerializer } from '../html/html-serializer';
import { CONTENT_EDITOR_DEFAULT_HTML_CONVERTERS } from '../html/default-converters';
import { contentEditorConvertBlock, ContentEditorConvertibleBlockType, CONTENT_EDITOR_CONVERTIBLE_BLOCKS } from '../convert-block';
import { ContentEditorContentEditableDirective } from '../content-editor-content-editable.directive';
import { findContentEditorBlock } from '../document';
import { ContentEditorImporter } from '../import/content-importer';
import { contentEditorImportedText } from '../import/inline-content';
import { ContentEditorHtmlImportOptions, ContentEditorImportOptions, ContentEditorImportError, ContentEditorImportPlacement } from '../import/types';
import { ContentEditorClipboardData, readContentEditorClipboard, readContentEditorTransfer, writeContentEditorClipboard } from '../clipboard';
import { ContentEditorDocument, ContentEditorBlock, ContentEditorText } from '../types';
import { Icon } from '@ngstarter-ui/components/icon';
import { AsyncPipe, isPlatformServer, NgComponentOutlet } from '@angular/common';
import { v7 as uuid } from 'uuid';
import { ContentBuilderStore } from '../content-builder.store';
import {
  CdkDrag,
  CdkDragDrop,
  CdkDragHandle,
  CdkDragPlaceholder,
  CdkDragStart,
  CdkDropList,
} from '@angular/cdk/drag-drop';
import { Menu, MenuItem, MenuTrigger, MenuCloseReason, MenuHeading, MenuContent, MenuHeader } from '@ngstarter-ui/components/menu';
import { ConfirmManager } from '@ngstarter-ui/components/confirm';
import { CdkMonitorFocus } from '@angular/cdk/a11y';
import { ContentEditorQuoteBlock } from '../_builder/quote-block/quote-block.component';
import { TextSelectionPopupDirective } from '../text-selection-popup.directive';
import { CommandBarComponent } from '../command-bar/command-bar.component';
import { BlockSelectionDirective } from '../directives/block-selection.directive';
import { Popover, PopoverContent, PopoverTriggerForDirective } from '@ngstarter-ui/components/popover';
import { fromEvent, Observable, Subject, Subscription } from 'rxjs';
import { auditTime, distinctUntilChanged, map, startWith, shareReplay } from 'rxjs/operators';
import { SelectionModel } from '@angular/cdk/collections';
import { List, ListItem, ListItemIcon, ListItemTitle } from '@ngstarter-ui/components/list';
import { SnackBar } from '@ngstarter-ui/components/snack-bar';

@Component({
  selector: 'ngs-content-editor-builder',
  exportAs: 'ngsContentEditorBuilder',
  imports: [
    Icon,
    NgComponentOutlet,
    AsyncPipe,
    CdkDrag,
    CdkDropList,
    CdkDragHandle,
    CdkDragPlaceholder,
    Menu,
    MenuItem,
    MenuTrigger,
    CdkMonitorFocus,
    TextSelectionPopupDirective,
    PopoverTriggerForDirective,
    Popover,
    PopoverContent,
    ListItemTitle,
    ListItemIcon,
    ListItem,
    List,
    MenuHeading,
    MenuContent, MenuHeader, FormField, Input, EmptyState, Kbd
  ],
  hostDirectives: [
    {
      directive: BlockSelectionDirective,
      inputs: [
        'autoScrollContainerSelector',
      ]
    }
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideContentEditor(),
    ContentEditorHtmlSerializer,
    ContentEditorImporter,
    ContentBuilderStore,
    {
      provide: CONTENT_BUILDER,
      useExisting: forwardRef(() => ContentBuilderComponent)
    }
  ],
  templateUrl: './content-builder.component.html',
  styleUrl: './content-builder.component.scss',
  host: {
    'class': 'ngs-content-editor-builder',
    '[class.is-compact]': 'compact()',
    '[class.is-block-dragging]': '_blockDragging()',
    '[class.is-selection-of-blocks-active]': 'isSelectionOfBlocksActive()',
    '[class.select-none]': 'isSelectionOfBlocksActive()',
    '[style.user-select]': 'isSelectionOfBlocksActive() ? "none" : null',
    'tabindex': '0',
    '(paste)': '_onPaste($event)',
    '(keydown)': '_onKeyDown($event)',
  }
})
export class ContentBuilderComponent implements OnInit, AfterViewInit, OnDestroy {
  private static readonly DRAFT_STORAGE_PREFIX = 'ngs-content-editor-builder:draft';

  readonly editor = inject(NgsHeadlessEditor);
  private readonly globalConfig = inject(CONTENT_EDITOR_CONFIG);
  private readonly htmlSerializer = inject(ContentEditorHtmlSerializer);
  private readonly importer = inject(ContentEditorImporter);
  private readonly snackBar = inject(SnackBar);
  private readonly destroyRef = inject(DestroyRef);
  readonly config = input<ContentEditorConfig>({});
  readonly compact = input(false);
  /** One insertion menu shared by root controls, nested collections and custom blocks. */
  readonly conversionMenu = viewChild.required<Menu>('conversionMenu');
  readonly conversionTypes = CONTENT_EDITOR_CONVERTIBLE_BLOCKS;
  readonly blockMenu = viewChild.required<Menu>('suggestionsMenu');
  private readonly document = inject(DOCUMENT);
  private readonly drafts = new ContentEditorDraftController();
  readonly draftStatus = this.drafts.status;
  readonly draftError = this.drafts.error;
  readonly draftSavedAt = this.drafts.savedAt;
  readonly documentId = input<string>();
  readonly draftDebounceMs = input<number | undefined, unknown>(undefined, { transform: numberAttribute });
  private draftKey = '';
  private loaded = false;
  private lastInput: ContentEditorDocument | null = null;

  private _platformId = inject(PLATFORM_ID);
  private _store = inject(ContentBuilderStore);
  private readonly dropList = viewChild.required(CdkDropList);
  readonly connectedDropLists = this._store.dropLists;
  private elRef: ElementRef<HTMLElement> = inject(ElementRef);
  readonly themeSource = this.elRef.nativeElement;
  private envInjector = inject(EnvironmentInjector);
  private cdr = inject(ChangeDetectorRef);
  private confirmManager = inject(ConfirmManager);
  private _resolvedScrollContainer: Element | Window | null = null;
  private _scrollEffect?: EffectRef;
  private _scrollSubject = new Subject<number>();
  private _scrollBindSub: Subscription | null = null;
  private _scroll$: Observable<number> | null = null;

  public get scrollContainerScrolled(): Observable<number> {
    if (!this._scroll$) {
      this._scroll$ = this._scrollSubject.asObservable().pipe(shareReplay(1));
    }
    return this._scroll$;
  }

  private blockDefs = signal<ContentEditorBlockDef[]>([
    ...CONTENT_EDITOR_EXTRA_BLOCK_DEFS,
    {
      component: () => import('../_builder/divider-block/divider-block.component').then(c => c.DividerBlockComponent),
      type: 'divider',
      options: {},
      empty: () => {
        return {
          content: null,
          settings: {}
        };
      }
    },
    {
      component: () => import('../_builder/paragraph-block/paragraph-block.component').then(c => c.ParagraphBlockComponent),
      type: 'paragraph',
      options: {},
      empty: () => {
        return {
          content: [createNgsHeadlessEditorText()],
          props: [],
          settings: {}
        };
      }
    },
    {
      component: () => import('../_builder/code-block/code-block.component').then(c => c.CodeBlockComponent),
      type: 'code',
      options: {},
      empty: () => {
        return {
          content: [createNgsHeadlessEditorText()],
          settings: {
            language: 'none',
          }
        };
      }
    },
    {
      component: () => import('../_builder/heading-block/heading-block.component').then(c => c.HeadingBlockComponent),
      type: 'heading',
      options: {},
      empty: () => {
        return {
          content: [createNgsHeadlessEditorText()],
          props: [],
          settings: {
            level: 2
          }
        };
      }
    },
    {
      component: () => import('../_builder/image-block/image-block.component').then(c => c.ImageBlockComponent),
      type: 'image',
      options: {
        uploadFn: (file: File, base64: string) => {
          return new Promise((resolve) => {
            resolve(base64);
          });
        }
      },
      empty: () => {
        return {
          content: {
            src: '',
            alt: ''
          },
          settings: {
            alignment: 'center',
            width: 'auto',
            height: 'auto',
            align: 'center',
            natualWidth: 'auto',
            naturalHeight: 'auto'
          }
        };
      }
    },
    {
      component: () => import('../_builder/video-block/video-block.component').then(c => c.VideoBlockComponent),
      type: 'video',
      options: {
        uploadFn: (file: File, base64: string) => {
          return new Promise((resolve) => {
            resolve(base64);
          });
        }
      },
      empty: () => {
        return {
          content: {
            src: '',
            caption: '',
            orientation: 'landscape'
          },
          settings: {
            alignment: 'center',
            width: 'auto',
            height: 'auto',
            align: 'center',
            natualWidth: 'auto',
            naturalHeight: 'auto'
          }
        };
      }
    },
    {
      component: () => import('../_builder/list-block/list-block.component').then(c => c.ListBlockComponent),
      type: 'bulletList',
      options: {},
      empty: () => {
        return {
          content: [],
          settings: {
            listStyle: 'bullet'
          }
        };
      }
    },
    {
      component: () => import('../_builder/list-block/list-block.component').then(c => c.ListBlockComponent),
      type: 'orderedList',
      options: {},
      empty: () => {
        return {
          content: [],
          settings: {
            listStyle: 'ordered'
          }
        };
      }
    },
    {
      component: () => import('../_builder/table-block/table-block.component').then(c => c.TableBlockComponent),
      type: 'table',
      options: {},
      empty: () => {
        return {
          content: [
            [
              {
                content: [createNgsHeadlessEditorText()],
                props: [],
                styles: {},
                options: {
                  colspan: 1,
                  rowspan: 1
                },
              },
              {
                content: [createNgsHeadlessEditorText()],
                props: [],
                styles: {},
                options: {
                  colspan: 1,
                  rowspan: 1
                }
              },
              {
                content: [createNgsHeadlessEditorText()],
                props: [],
                styles: {},
                options: {
                  colspan: 1,
                  rowspan: 1
                }
              }
            ],
            [
              {
                content: [createNgsHeadlessEditorText()],
                props: [],
                styles: {},
                options: {
                  colspan: 1,
                  rowspan: 1
                }
              },
              {
                content: [createNgsHeadlessEditorText()],
                props: [],
                options: {
                  colspan: 1,
                  rowspan: 1
                }
              },
              {
                content: [createNgsHeadlessEditorText()],
                props: [],
                styles: {},
                options: {
                  colspan: 1,
                  rowspan: 1
                }
              }
            ],
          ],
          settings: {}
        };
      }
    },
    {
      component: () => import('../_builder/quote-block/quote-block.component').then(c => c.QuoteBlockComponent),
      type: 'quote',
      options: {},
      empty: (): ContentEditorQuoteBlock => {
        return {
          content: {
            cite: {
              content: [createNgsHeadlessEditorText()],
              props: []
            },
            caption: {
              content: [createNgsHeadlessEditorText()],
              props: []
            }
          },
          settings: {}
        };
      }
    },
    {
      component: () => import('../_builder/embed-block/embed-block').then(c => c.EmbedBlock),
      type: 'embed',
      options: {},
      empty: () => {
        return {
          content: {
            url: '',
            type: ''
          },
          settings: {}
        };
      }
    },
  ].map(def => ({ ...def, toHtml: CONTENT_EDITOR_DEFAULT_HTML_CONVERTERS[def.type] })));

  content = input<ContentEditorDocument>(createNgsHeadlessEditorDocument());
  contentChangedDelay = input(500, {
    transform: numberAttribute
  });
  persistDraft = input(true, {
    transform: booleanAttribute
  });
  suggestions = input<any>([
    ...CONTENT_EDITOR_EXTRA_SUGGESTIONS,
    {
      type: 'heading',
      title: 'Headings',
    },
    {
      type: 'item',
      title: 'Heading 1',
      description: 'Top-level heading',
      iconName: 'fluent:text-header-1-24-regular',
      hotKeys: 'ALT + 1',
      blockType: 'heading',
      blockSettings: {
        level: 1
      }
    },
    {
      type: 'item',
      title: 'Heading 2',
      description: 'Key section heading',
      iconName: 'fluent:text-header-2-24-regular',
      hotKeys: 'ALT + 2',
      blockType: 'heading',
      blockSettings: {
        level: 2
      }
    },
    {
      type: 'item',
      title: 'Heading 3',
      description: 'Subsection and group heading',
      iconName: 'fluent:text-header-3-24-regular',
      hotKeys: 'ALT + 3',
      blockType: 'heading',
      blockSettings: {
        level: 3
      }
    },
    {
      type: 'heading',
      title: 'Basic blocks',
    },
    {
      type: 'item',
      title: 'Paragraph',
      description: 'The body of your document',
      iconName: 'fluent:text-paragraph-24-regular',
      hotKeys: 'ALT + 0',
      blockType: 'paragraph',
      blockSettings: {}
    },
    {
      type: 'item',
      title: 'Numbered List',
      description: 'List with ordered items',
      iconName: 'fluent:text-bullet-list-tree-24-regular',
      hotKeys: 'ALT + 0',
      blockType: 'orderedList',
      blockSettings: {}
    },
    {
      type: 'item',
      title: 'Bullet List',
      description: 'List with unordered items',
      iconName: 'fluent:text-bullet-list-ltr-24-regular',
      hotKeys: 'ALT + 0',
      blockType: 'bulletList',
      blockSettings: {}
    },
    {
      type: 'item',
      title: 'Quote',
      description: 'Quote or excerpt',
      iconName: 'fluent:text-quote-24-regular',
      hotKeys: 'ALT + 0',
      blockType: 'quote',
      blockSettings: {}
    },
    {
      type: 'item',
      title: 'Code',
      description: 'The code block with syntax highlighting',
      iconName: 'fluent:code-24-regular',
      hotKeys: 'ALT + 0',
      blockType: 'code',
      blockSettings: {}
    },
    {
      type: 'item',
      title: 'Divider',
      description: 'Visually divide blocks',
      iconName: 'fluent:minimize-24-regular',
      hotKeys: 'ALT + 0',
      blockType: 'divider',
      blockSettings: {}
    },
    {
      type: 'item',
      title: 'Table',
      description: 'Table with editable cells',
      iconName: 'fluent:table-24-regular',
      hotKeys: 'ALT + 0',
      blockType: 'table',
      blockSettings: {}
    },
    {
      type: 'heading',
      title: 'Media',
    },
    {
      type: 'item',
      title: 'Image',
      description: 'Image with caption',
      iconName: 'fluent:image-24-regular',
      hotKeys: 'ALT + 0',
      blockType: 'image',
      blockSettings: {}
    },
    {
      type: 'item',
      title: 'Video',
      description: 'Video with caption',
      iconName: 'fluent:video-24-regular',
      hotKeys: 'ALT + 0',
      blockType: 'video',
      blockSettings: {}
    },
    {
      type: 'heading',
      title: 'Embeds',
    },
    {
      type: 'item',
      title: 'Embed',
      description: 'For PDFs, Google Maps and more',
      iconName: 'fluent:window-24-regular',
      hotKeys: 'ALT + 0',
      blockType: 'embed',
      blockSettings: {
        width: null,
        height: null
      }
    },
  ]);
  options = input<ContentEditorOptions>({});
  scrollContainer = input<string>();

  readonly contentChanged = output<ContentEditorDocument>();

  readonly focusChanged = new EventEmitter<void>();
  protected readonly _content = this._store.blocks;
  protected blockDefsMap = new Map<string, any>();
  protected blockDefsOptionsMap = new Map<string, any>();
  protected _blockDragging = signal(false);
  public isSelectionOfBlocksActive = signal(false);

  readonly selectedBlocksModel = new SelectionModel<string>(true);

  commandBar = CommandBarComponent;

  get api() {
    return {
      focusChanged: new EventEmitter<void>(),
    }
  }

  // Build helper maps: component map and merged options map
  readonly insertionSuggestions = computed(() => {
    const config = mergeContentEditorConfig(this.globalConfig, this.config());
    const custom = Object.entries(config.blocks ?? {}).flatMap(([type, definition]) => definition.menu ? [{
      type: 'item', title: definition.menu.title, description: definition.menu.description ?? '',
      iconName: definition.menu.iconName ?? 'fluent:document-24-regular', blockType: type,
      blockSettings: definition.menu.settings ?? {}, hotKeys: ''
    }] : []);
    const defaults = this.suggestions();
    const existingTypes = new Set(defaults.filter((item: any) => item.type === 'item').map((item: any) => item.blockType));
    const extra = custom.filter(item => !existingTypes.has(item.blockType));
    return [...defaults.map((item: any) => custom.find(entry => entry.blockType === item.blockType) ?? item),
      ...(extra.length ? [{ type: 'heading', title: 'Custom blocks' }, ...extra] : [])];
  });
  readonly menuQuery = signal('');
  readonly filteredInsertionSuggestions = computed(() => {
    const query = this.menuQuery().trim().toLocaleLowerCase();
    if (!query) return this.insertionSuggestions();
    const items: any[] = []; let heading: any = null;
    for (const item of this.insertionSuggestions()) {
      if (item.type === 'heading') { heading = item; continue; }
      if (!`${item.title} ${item.description ?? ''} ${item.blockType}`.toLocaleLowerCase().includes(query)) continue;
      if (heading) { items.push(heading); heading = null; }
      items.push(item);
    }
    return items;
  });
  onMenuSearchKeydown(event: KeyboardEvent, target: ContentEditorBlockInsertionTarget): void {
    event.stopPropagation();
    if (event.key === 'ArrowDown') { event.preventDefault(); this.blockMenu().items()[0]?.focus(); }
    if (event.key === 'Escape') this.blockMenu().closed.emit('keydown');
    if (event.key === 'Enter') {
      const first = this.filteredInsertionSuggestions().find(item => item.type === 'item');
      if (first) { event.preventDefault(); this.addBlockFromSuggestionMenu(this.blockMenu(), target, first.blockType, first.blockSettings); }
    }
  }

  private readonly componentSources = new Map<string, unknown>();

  private buildBlockDefMaps() {
    const overrides = this.options() || {} as ContentEditorOptions;
    const config = mergeContentEditorConfig(this.globalConfig, this.config());
    this.blockDefsOptionsMap = new Map<string, any>();

    const definitions = new Map(this.blockDefs().map(def => [def.type, def]));
    for (const [type, block] of Object.entries(config.blocks ?? {})) {
      const previous = definitions.get(type);
      if (!previous && !(block.editor || block.loadEditor)) continue;
      const component = block.loadEditor ?? (block.editor ? () => Promise.resolve(block.editor!) : previous!.component);
      definitions.set(type, { ...previous, type, component,
        empty: block.create ? () => {
          const initial = block.create!();
          return { content: initial.content, settings: initial.attrs?.['settings'] ?? {}, props: initial.attrs?.['props'] ?? [], attrs: initial.attrs };
        } : previous?.empty ?? (() => ({ content: null, settings: {} })),
        toHtml: block.toHtml ?? previous?.toHtml, options: previous?.options ?? {}
      });
      const source = block.loadEditor ?? block.editor ?? previous?.component;
      if (this.componentSources.get(type) !== source) this.blockDefsMap.delete(type);
      this.componentSources.set(type, source);
    }
    for (const type of this.blockDefsMap.keys()) if (!definitions.has(type)) this.blockDefsMap.delete(type);
    definitions.forEach(def => {
      const configured = config.blocks?.[def.type];
      const source = configured?.loadEditor ?? configured?.editor ?? def.component;
      if (this.componentSources.get(def.type) !== source) this.blockDefsMap.delete(def.type);
      this.componentSources.set(def.type, source);
      if (!this.blockDefsMap.has(def.type)) this.blockDefsMap.set(def.type, def.component());
      this.blockDefsOptionsMap.set(def.type, { ...def.options, toHtml: def.toHtml,
        ...config.blocks?.[def.type]?.options, ...(overrides[def.type] || {}) });
    });
    this.resolvedBlockDefs = definitions;
  }
  private resolvedBlockDefs = new Map<string, ContentEditorBlockDef>();

  /** Shared by nested block collections; all edits use this root editor. */
  get rootBuilder(): ContentBuilderComponent { return this; }
  getBlockComponent(type: string): any { return this.blockDefsMap.get(type); }
  createBlockView(type: string, settings = {}, content?: any): ContentEditorBlockView { return this._createBlock(type, settings, content); }

  getBlockDefOption(type: string, key: string): any {
    return this.blockDefsOptionsMap.get(type)?.[key];
  }

  ngOnInit() {
    this.lastInput = this.content();
    this.buildBlockDefMaps();
    this.configureDraft();
    const document = this._getDraftContent() ?? this.lastInput;
    const last = document.blocks.at(-1);
    // Compact editors already provide an explicit insertion button after the last block.
    const blocks = !this.compact() && last && (last.type !== 'paragraph' || contentEditorText(last.content).length > 0)
      ? [...document.blocks, { id: uuid(), type: 'paragraph', content: [createNgsHeadlessEditorText()] }]
      : document.blocks;
    this._store.setBlocks({ version: 1, blocks });
    this.buildBlockDefMaps();
    this.loaded = true;
    if (!isPlatformServer(this._platformId) && this._content().length === 1) {
      this.focusBlock(this._content()[0].id);
    }
  }

  constructor() {
    inject(DestroyRef).onDestroy(() => this.drafts.flush());
    effect(() => {
      this.config();
      this.options();
      untracked(() => { if (this.loaded) this.buildBlockDefMaps(); });
    });
    effect(() => {
      const value = this.content();
      this.documentId(); this.persistDraft(); this.draftDebounceMs(); this.config();
      untracked(() => {
        if (!this.loaded) return;
        const previousKey = this.draftKey;
        this.configureDraft();
        if (value !== this.lastInput || previousKey !== this.draftKey) {
          this.lastInput = value;
          this._store.setBlocks(previousKey !== this.draftKey ? this._getDraftContent() ?? value : value);
        }
      });
    });
    effect(() => {
      const document = this.editor.document();
      const origin = this.editor.origin();
      if (this.loaded && origin !== 'external') {
        untracked(() => {
          this._saveDraft(document);
          this.contentChanged.emit(document);
        });
      }
    });
  }

  ngAfterViewInit(): void {
    if (isPlatformServer(this._platformId)) {
      return;
    }
    this._store.registerDropList(this.dropList());
    // Initial resolve after view init
    this._resolvedScrollContainer = this._computeScrollContainer();
    // Bind the scroll subscription to the current container
    this._rebindScrollListener();

    // Watch for changes of the input selector and recompute when it changes.
    // Create the signal effect within a valid injection context to satisfy Angular's requirement.
    runInInjectionContext(this.envInjector, () => {
      this._scrollEffect = effect(() => {
        const _selector = this.scrollContainer();
        this._resolvedScrollContainer = this._computeScrollContainer();
        // Rebind the listener when the container changes
        this._rebindScrollListener();
      });
    });
  }

  /**
   * Public accessor for the resolved scroll container. If not computed yet, it will compute now.
   */
  getScrollContainer(): Element | Window {
    if (isPlatformServer(this._platformId)) {
      return ({} as any);
    }
    if (!this._resolvedScrollContainer) {
      this._resolvedScrollContainer = this._computeScrollContainer();
    }
    return this._resolvedScrollContainer || (window as unknown as Window);
  }

  /**
   * Resolves the scroll container element according to the following rules:
   * - If `scrollContainer` input is provided, uses `closest(selector)` starting from the host element.
   * - If not provided or `closest` returned null, automatically finds the first scrollable parent by walking up the DOM.
   * - Fallback to `document.scrollingElement` or `window` if nothing suitable found.
   */
  private _computeScrollContainer(): Element | Window | null {
    if (isPlatformServer(this._platformId)) {
      return null;
    }
    const host: HTMLElement = this.elRef?.nativeElement as HTMLElement;
    if (!host) {
      return (document.scrollingElement || window);
    }

    const selector = this.scrollContainer();
    if (selector && typeof selector === 'string') {
      try {
        const matched = host.closest(selector);
        if (matched) {
          return matched as Element;
        }
      } catch (_) {
        // If selector is invalid, ignore and fallback to auto detection
      }
    }

    // Auto-detect by traversing parents
    let parent: HTMLElement | null = host.parentElement;
    while (parent) {
      if (this._isElementScrollable(parent)) {
        return parent;
      }
      parent = parent.parentElement;
    }

    return (document.scrollingElement || window);
  }

  private _isElementScrollable(el: HTMLElement): boolean {
    const style = getComputedStyle(el);
    const overflowY = style.overflowY;
    const overflowX = style.overflowX;
    const canScrollY = (overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay') && el.scrollHeight > el.clientHeight;
    const canScrollX = (overflowX === 'auto' || overflowX === 'scroll' || overflowX === 'overlay') && el.scrollWidth > el.clientWidth;
    return canScrollY || canScrollX;
  }

  private _rebindScrollListener(): void {
    if (isPlatformServer(this._platformId)) {
      return;
    }
    // Unsubscribe from the previous container, if any
    if (this._scrollBindSub) {
      try {
        this._scrollBindSub.unsubscribe();
      } catch {
      }
      this._scrollBindSub = null;
    }
    const container = this._resolvedScrollContainer ?? this._computeScrollContainer();
    if (!container) {
      return;
    }
    // Create the scroll source
    const getTop = () => {
      if (container instanceof Window) {
        return container.scrollY || (container as any).pageYOffset || 0;
      }
      return (container as Element).scrollTop || 0;
    };
    const source$ = fromEvent(container as any, 'scroll').pipe(
      auditTime(50),
      map(() => getTop()),
      startWith(getTop()),
      distinctUntilChanged(),
    );
    // Subscribe and forward values to the shared Subject
    this._scrollBindSub = source$.subscribe(top => {
      this._scrollSubject.next(top);
    });
  }

  // Duplicate ngOnDestroy removed; see the implementation at the end of the class

  appendBlock(type: string, focus: boolean = true) {
    this.insertBlock(type, this._content().length, {}, focus);
  }

  insertBlock(type: string, index: number, options?: object, focus: boolean = true, content?: any): ContentEditorBlock {
    const isLastIndex = index === this._content().length;
    const newBlock = this._createBlock(type, options, content);

    if (focus) {
      this.focusBlock(newBlock.id);
    }

    this._store.addBlock(newBlock, index);

    if (!this.compact() && isLastIndex && this._content()[index].type !== 'paragraph') {
      this.appendBlock('paragraph', false);
    }

    this.emitContentChangeEvent();

    return this.editor.document().blocks.find(block => block.id === newBlock.id)!;
  }

  private _createBlock(type: string, settings = {}, content?: any): ContentEditorBlockView {
    const blockDef = this.resolvedBlockDefs.get(type) ?? this.blockDefs().find(item => item.type === type);
    if (!blockDef) throw new Error(`No Content Editor definition for "${type}"`);
    const empty = blockDef.empty();

    if (settings) {
      empty.settings = {
        ...empty.settings,
        ...settings
      };
    }

    if (content !== undefined) {
      empty.content = content;
    }

    return {
      id: uuid(),
      type: blockDef.type,
      isEmpty: content === undefined || (Array.isArray(content) && !contentEditorText(content)),
      ...empty
    };
  }

  addBlock(type: string, options: object, index: number = -1) {
    if (index === -1) {
      if (this._store.activeBlockId()) {
        index = this._content().findIndex(dataBlock => dataBlock.id === this._store.activeBlockId()) + 1;
      } else {
        index = this._content().length;
      }
    }

    this.insertBlock(type, index, options);
  }

  canConvertBlock(id: string): boolean {
    const block = findContentEditorBlock(this.editor.document().blocks, id);
    return !!block && this.conversionTypes.includes(block.type as ContentEditorConvertibleBlockType) && !this.editor.readOnly();
  }

  convertBlock(id: string, type: ContentEditorConvertibleBlockType, settings: Readonly<Record<string, unknown>> = {}): boolean {
    if (!this.canConvertBlock(id)) return false;
    const regions = Array.from(this.elRef.nativeElement.querySelectorAll<HTMLElement>('.ngs-content-editor-content-editable'));
    const activeElement = regions.find(element => element.closest('[data-block-id]')?.getAttribute('data-block-id') === id && ContentEditorContentEditableDirective.forElement(element)?.region.active());
    const region = ContentEditorContentEditableDirective.forElement(activeElement ?? null);
    let selection = region?.region.editor.selection();
    const source = findContentEditorBlock(this.editor.document().blocks, id)!;
    if (selection && source.type === 'quote' && type !== 'quote' && activeElement?.classList.contains('caption')) {
      const quote: any = source.content;
      const caption = contentEditorText(quote.caption?.content);
      const text = contentEditorText(quote.cite.content) + (caption ? '\n' + caption : '');
      const shift = contentEditorText(quote.cite.content).length + (caption ? 1 : 0);
      const lines = text.split('\n');
      const point = (value: { blockId: string; offset: number }) => {
        const regionLines = region!.region.editor.document().blocks;
        const index = regionLines.findIndex(line => line.id === value.blockId);
        let offset = shift + regionLines.slice(0, index).reduce((sum, line) => sum + contentEditorText(line.content).length + 1, 0) + value.offset;
        let line = 0;
        while (line < lines.length - 1 && offset > lines[line].length) { offset -= lines[line].length + 1; line++; }
        return { blockId: `line-${line}`, offset };
      };
      selection = { anchor: point(selection.anchor), focus: point(selection.focus) };
    }
    const blocks = cloneContentEditorValue([...this.editor.document().blocks]);
    const block = findContentEditorBlock(blocks, id)!;
    Object.assign(block, contentEditorConvertBlock(block, type, settings));
    this.editor.updateDocument({ version: 1, blocks });
    if (selection) this._store.restoreTextSelection.set({ blockId: id, selection });
    return true;
  }

  duplicateBlock(blockId: string) {
    const index = this._content().findIndex(dataBlock => dataBlock.id === blockId);
    if (index === -1) {
      return;
    }

    const original = this._content()[index];

    // Deep clone mutable fields to avoid shared references
    const clonedContent = original.content != null ? JSON.parse(JSON.stringify(original.content)) : original.content;
    const clonedSettings = original.settings != null ? JSON.parse(JSON.stringify(original.settings)) : original.settings;
    const clonedProps = original.props != null ? JSON.parse(JSON.stringify(original.props)) : original.props;

    const duplicated: ContentEditorBlockView = {
      ...original,
      id: uuid(),
      isEmpty: false,
      content: clonedContent,
      settings: clonedSettings,
      props: clonedProps,
    } as ContentEditorBlockView;

    this.regenerateChildIds(duplicated);
    const insertIndex = index + 1;
    this._store.addBlock(duplicated, insertIndex);

    this.focusBlock(duplicated.id);
    this.emitContentChangeEvent();
  }

  private regenerateChildIds(block: any): void {
    for (const children of contentEditorChildCollections(block)) {
      for (const child of children) { (child as any).id = uuid(); this.regenerateChildIds(child); }
    }
    if (block.type === 'grid') for (const cell of block.content.cells) cell.id = uuid();
    if (block.type === 'gallery') for (const image of block.content.images) image.id = uuid();
  }

  duplicateSelectedBlocks(popover: Popover) {
    const selectedIds = [...this.selectedBlocksModel.selected] as string[];
    if (!selectedIds.length) return;

    // Process in visual order (top to bottom)
    const ordered = selectedIds
      .map(id => ({ id, index: this._content().findIndex(b => b.id === id) }))
      .filter(x => x.index !== -1)
      .sort((a, b) => a.index - b.index)
      .map(x => x.id);

    const newIds: string[] = [];

    for (const id of ordered) {
      // Get current index of the original before duplicating
      const idx = this._content().findIndex(b => b.id === id);
      if (idx === -1) continue;

      this.duplicateBlock(id);

      // After duplication, the new block is placed right after the original
      const newBlock = this._content()[idx + 1];
      if (newBlock) {
        newIds.push(newBlock.id);
      }
    }

    // Select duplicated blocks
    this.selectedBlocksModel.clear();
    if (newIds.length) {
      this.selectedBlocksModel.select(...newIds);
    }
    this.cdr.markForCheck();
  }

  deleteBlock(blockId: string) {
    if (this._content().length === 1) {
      return;
    }

    const index = this._content().findIndex(dataBlock => dataBlock.id === blockId);

    if (index !== -1) {
      this._store.deleteBlock(blockId, index);

      const prevBlock = this._content()[index - 1];

      if (prevBlock) {
        this.focusBlock(prevBlock.id);
      }

      this.emitContentChangeEvent();
    }
  }

  setBlockProps(id: string, props: ContentEditorItemProperty[]) {
    this._store.updateBlock(id, { props });
    this.emitContentChangeEvent();
  }

  tableWidthAction(id: string): string | null {
    const block = findContentEditorBlock(this.editor.document().blocks, id);
    if (block?.type !== 'table') return null;
    const settings = block.attrs?.['settings'] as ContentEditorTableBlockSettings | undefined;
    return settings?.fullWidth === false ? 'Fit to full width' : 'Use manual column widths';
  }

  toggleTableWidth(id: string): void {
    const block = findContentEditorBlock(this.editor.document().blocks, id);
    if (block?.type !== 'table') return;
    const settings = block.attrs?.['settings'] as ContentEditorTableBlockSettings | undefined;
    this._store.updateBlock(id, { settings: { ...settings, fullWidth: settings?.fullWidth === false } });
  }

  insertEmptyBlock(index: number) {
    this.insertBlock('paragraph', index + 1);
    this.emitContentChangeEvent();
  }
  updateParagraph(id: string, data: Partial<ContentEditorBlockView>): void { this._store.updateBlock(id, data); }
  chooseBlock(target: ContentEditorBlockInsertionTarget, type: string, options: object): void {
    const collection = contentEditorCollection(this.editor.document().blocks, target.scope);
    const afterIndex = target.afterId ? collection.findIndex(block => block.id === target.afterId) : -1;
    const index = afterIndex < 0 ? collection.length : afterIndex + 1;
    if (!target.scope.parentId) this.insertBlock(type, index, options);
    else {
      const block = this.createBlockView(type, options);
      this._store.addBlock(block, index, target.scope);
      this.focusBlock(block.id);
    }
  }

  focusBlock(id: string | null) {
    this._store.setFocusedBlockId(id);
    this.focusChanged.emit();
  }

  isBlockFocused(id: string) {
    return this._store.focusedBlockId() === id;
  }

  isActiveBlock(id: string) {
    return this._store.activeBlockId() === id;
  }

  drop(event: CdkDragDrop<import('../types').ContentEditorBlockScope>) {
    this._store.moveBetweenCollections(event.previousIndex, event.currentIndex, event.previousContainer.data, event.container.data);
    this.emitContentChangeEvent();
  }

  readonly canEnterRoot = (_drag: CdkDrag, drop: CdkDropList): boolean => {
    const pointer = this._store.dragPointer();
    // Connected parent lists must yield to the nested collection under the pointer.
    // Otherwise CDK selects the outer list before considering any of its children.
    const nearest = pointer ? this.document.elementFromPoint(pointer.x, pointer.y)?.closest('.cdk-drop-list') : null;
    return !nearest || nearest.id === drop.id;
  };

  onTagSelected(tagName: string | null): void {
    // console.log('Tag selected event received:', tagName);
  }

  getData() {
    return this.editor.document();
  }

  /** Structured transfers split the active text block without flattening lists/tables. */
  pasteBlocksAtSelection(id: string, imported: ContentEditorDocument, start: number, end: number, preserveBlocks = false): boolean {
    if (this.editor.readOnly() || !imported.blocks.length) return false;
    const blocks = cloneContentEditorValue([...this.editor.document().blocks]);
    const source = findContentEditorBlock(blocks, id);
    const scope = contentEditorBlockScope(blocks, id) ?? this._store.insertionTarget().scope;
    if (!source) {
      // The empty nested paragraph is a UI placeholder until its first edit.
      const collection = contentEditorCollection(blocks, scope);
      if (collection.length) return false;
      this.applyImport(imported, { mode: 'insert', target: { scope } }); return true;
    }
    if (!['paragraph', 'heading'].includes(source.type)) return false;
    const text = source.content as ContentEditorText;
    const before = contentEditorSliceText(text, 0, Math.min(start, end));
    const after = contentEditorSliceText(text, Math.max(start, end));
    const insertion = contentEditorCopyBlocks(imported.blocks);
    if (contentEditorText(before)) {
      if (!preserveBlocks && source.type === 'paragraph' && insertion[0].type === 'paragraph') insertion[0] = {
        ...source, content: [...before, ...insertion[0].content as ContentEditorText]
      };
      else insertion.unshift({ ...source, content: before });
    }
    const last = insertion.at(-1)!;
    const textLast = ['paragraph', 'heading'].includes(last.type);
    const caretLines = textLast ? contentEditorText(last.content).split('\n') : [''];
    const caretPoint = { blockId: `line-${caretLines.length - 1}`, offset: caretLines.at(-1)!.length };
    if (textLast && !preserveBlocks) insertion[insertion.length - 1] = { ...last, content: [...last.content as ContentEditorText, ...after] };
    else if (contentEditorText(after)) insertion.push({ id: uuid(), type: 'paragraph', content: after, attrs: { props: source.attrs?.['props'] ?? [] } });
    const items = [...contentEditorCollection(blocks, scope)];
    items.splice(items.findIndex(block => block.id === id), 1, ...insertion);
    replaceContentEditorCollection(blocks, scope, items);
    this.editor.updateDocument({ version: 1, blocks });
    if (textLast) this._store.restoreTextSelection.set({ blockId: last.id, selection: { anchor: caretPoint, focus: caretPoint } });
    return true;
  }

  /** Validates before replacing the document. Import is one undoable edit. */
  importJson(source: unknown, config: ContentEditorConfig = {}, options: ContentEditorImportOptions & ContentEditorImportPlacement = {}): ContentEditorDocument {
    return this.applyImport(this.importer.fromJson(source, mergeContentEditorConfig(this.config(), config), options), options);
  }

  importHtml(html: string, config: ContentEditorConfig = {}, options: ContentEditorHtmlImportOptions & ContentEditorImportPlacement = {}): ContentEditorDocument {
    return this.applyImport(this.importer.fromHtml(html, mergeContentEditorConfig(this.config(), config), options), options);
  }

  async copyBlocksToClipboard(ids: readonly string[] = this.selectedBlocksModel.selected): Promise<boolean> {
    const selected = new Set(ids);
    const collect = (blocks: readonly ContentEditorBlock[]): ContentEditorBlock[] => blocks.flatMap(block =>
      selected.has(block.id) ? [block] : contentEditorChildCollections(block).flatMap(collect)
    );
    const blocks = collect(this.getData().blocks);
    if (!blocks.length) return false;
    const document: ContentEditorDocument = { version: 1, blocks };
    const text = contentEditorText(contentEditorImportedText(blocks));
    let copied = false;
    try {
      const config = mergeContentEditorConfig(this.htmlExportConfig(), {
        includeStyles: false,
        unknownBlockToHtml: this.config().unknownBlockToHtml ?? this.globalConfig.unknownBlockToHtml ??
          ((block, context) => `<p>${context.escape(contentEditorText(block.content))}</p>`)
      });
      copied = await writeContentEditorClipboard(this.document, {
        json: JSON.stringify(document), html: this.htmlSerializer.toHtml(document, config), text
      });
    } catch {
      // A custom converter or inaccessible clipboard can prevent copying.
    }
    if (!this.destroyRef.destroyed) {
      this.snackBar.open(copied ? 'Blocks copied' : 'Could not copy blocks', undefined, { duration: 2500 });
    }
    return copied;
  }

  async pasteBlocksFromClipboard(target = this.getInsertionTarget()): Promise<boolean> {
    if (this.editor.readOnly()) return false;
    const data = await readContentEditorClipboard(this.document);
    if (this.destroyRef.destroyed || this.editor.readOnly()) return false;
    const inserted = !!data && this.pasteClipboardBlocks(data, target);
    if (!inserted) this.snackBar.open('Could not paste blocks', undefined, { duration: 2500 });
    return inserted;
  }

  getInsertionTarget(): ContentEditorBlockInsertionTarget {
    const saved = this._store.insertionTarget();
    const id = saved.afterId ?? this._store.activeBlockId() ?? this._store.focusedBlockId();
    const scope = id ? contentEditorBlockScope(this.editor.document().blocks, id) : null;
    if (scope) return { scope, afterId: id! };
    return { scope: saved.scope };
  }

  private applyImport(document: ContentEditorDocument, placement: ContentEditorImportPlacement = {}): ContentEditorDocument {
    if (!this.loaded) throw new ContentEditorImportError('$editor', 'Initialize the builder before importing');
    if (this.editor.readOnly()) throw new ContentEditorImportError('$editor', 'Cannot import into a read-only editor');
    if (placement.mode === 'insert') {
      const target = placement.target ?? this.getInsertionTarget();
      const blocks = cloneContentEditorValue([...this.editor.document().blocks]);
      if (target.scope.parentId) {
        const parent = findContentEditorBlock(blocks, target.scope.parentId);
        if (!parent || !['toggle', 'grid'].includes(parent.type) ||
          (parent.type === 'grid' && !(parent.content as any).cells.some((cell: any) => cell.id === target.scope.cellId))) {
          throw new ContentEditorImportError('$target.scope', 'Insertion collection does not exist');
        }
      }
      const items = [...contentEditorCollection(blocks, target.scope)];
      const index = target.afterId ? items.findIndex(block => block.id === target.afterId) : items.length - 1;
      if (target.afterId && index < 0) throw new ContentEditorImportError('$target.afterId', 'Insertion block does not exist in this collection');
      items.splice(index + 1, 0, ...contentEditorCopyBlocks(document.blocks));
      replaceContentEditorCollection(blocks, target.scope, items);
      this.editor.updateDocument({ version: 1, blocks });
    } else this.editor.updateDocument(document);
    this.selectedBlocksModel.clear();
    this._store.setFocusedBlockId(null);
    this._store.setActiveBlockId(null);
    return this.getData();
  }

  /** Exports the live document, including nested blocks, through the configured converters. */
  toHtml(config: ContentEditorConfig = {}): string {
    return this.htmlSerializer.toHtml(this.getData(), mergeContentEditorConfig(this.htmlExportConfig(), config));
  }

  private htmlExportConfig(): ContentEditorConfig {
    const defaults: ContentEditorConfig = { blocks: Object.fromEntries(this.blockDefs().map(def => [def.type, { toHtml: def.toHtml }])) };
    return mergeContentEditorConfig(defaults, this.globalConfig, this.config());
  }

  blockToHtml(block: ContentEditorBlock, config: ContentEditorConfig = {}): string {
    return this.htmlSerializer.blockToHtml(block, mergeContentEditorConfig(this.config(), config));
  }

  emitContentChangeEvent() {
    // Document changes, including undo/redo, are emitted by the root effect.
  }

  selectBlock(blockId: string, multiple = false) {
    if (!this._content().some(block => block.id === blockId)) return;
    if (!multiple) {
      this.selectedBlocksModel.clear();
    }
    this.selectedBlocksModel.select(blockId);
    this.cdr.markForCheck();
  }

  unselectBlock(blockId: string) {
    this.selectedBlocksModel.deselect(blockId);
    this.cdr.markForCheck();
  }

  unselectSelectedBlocks() {
    this.selectedBlocksModel.clear();
    this.cdr.markForCheck();
  }

  isBlockSelected(blockId: string) {
    return this.selectedBlocksModel.isSelected(blockId);
  }

  deleteSelectedBlocks(popover?: Popover) {
    const selectedIds = [...this.selectedBlocksModel.selected] as string[];
    if (!selectedIds.length) {
      return;
    }

    const confirmRef = this.confirmManager.open({
      title: 'Delete blocks',
      description: 'Selected blocks will be deleted.'
    });

    confirmRef.confirmed.subscribe(() => {
      // Delete from bottom to top to keep indexes stable
      const toDelete = selectedIds
        .map(id => ({ id, index: this._content().findIndex(b => b.id === id) }))
        .filter(x => x.index !== -1)
        .sort((a, b) => b.index - a.index);

      this._store.deleteBlocks(toDelete.map(item => item.id));

      this.unselectSelectedBlocks();
    });
  }

  protected _onKeyDown(event: KeyboardEvent) {
    if (event.defaultPrevented) return;
    if (!event.defaultPrevented && (event.ctrlKey || event.metaKey) && ['z', 'y'].includes(event.key.toLowerCase())) {
      const redo = event.key.toLowerCase() === 'y' || event.shiftKey;
      if (redo ? this.editor.redo() : this.editor.undo()) event.preventDefault();
      return;
    }
    if ((event.key === 'Delete' || event.key === 'Backspace') && this.selectedBlocksModel.hasValue()) {
      const target = event.target as HTMLElement;
      const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;

      // If we are in an input/contenteditable, only delete if multiple blocks are selected
      // or if it's not a Backspace (to avoid deleting text while trying to delete blocks)
      // Actually, if blocks are selected, they usually have a blue background and the user intent is likely to delete blocks.
      // But if there's only ONE block selected AND we are typing in it, we probably want to delete text.

      if (isInput && this.selectedBlocksModel.selected.length === 1) {
         // Let the default behavior happen for text editing
         return;
      }

      event.preventDefault();
      this.deleteSelectedBlocks();
    }
  }

  protected onDragStarted(event: CdkDragStart, block: ContentEditorBlockView) {
    this._blockDragging.set(true);
    this._store.setDragging(true);
  }

  protected onDragEnded(event: CdkDragStart, block: ContentEditorBlockView) {
    this._blockDragging.set(false);
    this._store.setDragging(false);
  }

  protected addBlockFromSuggestionMenu(suggestionsMenu: Menu, target: ContentEditorBlockInsertionTarget, type: string, options: object) {
    suggestionsMenu.closed.emit('click');
    this.chooseBlock(target, type, options);
  }

  protected preventMenuClose(event: Event) {
    event.stopPropagation();
    event.preventDefault();
  }

  protected setActiveBlockId(event: Event, id: string | null) {
    event.stopPropagation();
    event.preventDefault();
    this._store.setActiveBlockId(id);
    this._store.setFocusedBlockId(id);
    this.focusChanged.emit();
  }

  protected onFocusChange(origin: string | null, dataBlock: ContentEditorBlockView) {
  }

  protected onSuggestionsMenuClose(reason: MenuCloseReason) {
    this.menuQuery.set('');
    if (!reason) {
      this._store.setFocusedBlockId(this._store.activeBlockId());
      this.focusChanged.emit();
    }

    // need some delay to prevent the flickering
    setTimeout(() => this._store.setActiveBlockId(null), 250);
  }

  ngOnDestroy(): void {
    if (isPlatformServer(this._platformId)) {
      return;
    }
    this._store.unregisterDropList(this.dropList());

    if (this._scrollBindSub) {
      try {
        this._scrollBindSub.unsubscribe();
      } catch {
      }
      this._scrollBindSub = null;
    }

    if (this._scrollEffect) {
      try {
        this._scrollEffect.destroy();
      } catch {
      }
      this._scrollEffect = undefined;
    }

    try {
      this._scrollSubject.complete();
    } catch {
    }

    this._scroll$ = null;
  }

  private configureDraft(): void {
    this.draftKey = this._getDraftStorageKey();
    const config = mergeContentEditorConfig(this.globalConfig, this.config()).draft;
    this.drafts.configure(this.draftKey, this._canUseDraftStorage(), {
      ...config, ...(this.draftDebounceMs() === undefined ? {} : { debounceMs: this.draftDebounceMs() })
    });
  }
  private _getDraftContent(): ContentEditorDocument | null {
    return this.drafts.read(source => this.importer.fromJson(source, this.config()));
  }
  private _saveDraft(content: ContentEditorDocument): void { this.drafts.schedule(content); }
  saveDraftNow(): void { this.drafts.schedule(this.getData()); this.drafts.flush(); }
  clearDraft(): void { this.drafts.clear(); }
  private _canUseDraftStorage(): boolean { return !isPlatformServer(this._platformId) && this.persistDraft(); }

  private _getDraftStorageKey(prefix = ContentBuilderComponent.DRAFT_STORAGE_PREFIX): string {
    if (this.documentId()?.trim()) return `${prefix}:document:${encodeURIComponent(this.documentId()!)}`;
    const elementId = this.elRef.nativeElement.id;
    const locationKey = typeof window === 'undefined'
      ? 'server'
      : `${window.location.pathname}${window.location.search}`;
    const instanceKey = elementId ? `:${elementId}` : '';

    return `${prefix}:${locationKey}${instanceKey}`;
  }

  onSettingsPopoverClose() {
  }

  protected _onPaste(event: ClipboardEvent) {
    const target = event.target as HTMLElement;
    const isInsideCodeBlock = target.closest('.ngs-code-block') ||
                            target.closest('.cm-editor') ||
                            target.closest('.cm-content') ||
                            target.classList.contains('cm-content') ||
                            target.classList.contains('cm-line');

    if (event.defaultPrevented || target.closest('input, textarea, ngs-content-editor-nested-blocks, .ngs-headless-editor-surface') || isInsideCodeBlock) {
      return;
    }

    if (!event.clipboardData || this.editor.readOnly()) return;
    const data = readContentEditorTransfer(event.clipboardData);
    if (!data.html && !data.text && !data.json) {
      return;
    }

    // Check if we are pasting into a block that should handle its own paste (like code block)
    // but might not have been caught by target.closest if it's currently empty or has different structure.
    const activeBlockId = this._store.activeBlockId() || this._store.focusedBlockId();
    if (activeBlockId) {
      const activeBlock = this._content().find(b => b.id === activeBlockId);
      if (activeBlock?.type === 'code') {
        return;
      }
    }

    event.preventDefault();
    event.stopPropagation();

    const afterId = activeBlockId && this._content().some(block => block.id === activeBlockId) ? activeBlockId : undefined;
    this.pasteClipboardBlocks(data, { scope: {}, afterId });
  }

  private pasteClipboardBlocks(data: ContentEditorClipboardData, target: ContentEditorBlockInsertionTarget): boolean {
    let imported: ContentEditorDocument | undefined;
    try {
      imported = this.importer.fromClipboard(data, this.config())?.document;
    } catch {
      // Plain text may still be usable when rich HTML cannot be imported.
    }
    if (!imported?.blocks.length && data.text) {
      const lines = data.text.split(/\r?\n/);
      const isCodeLike = lines.length > 1 && /[{};\t]| {2}/.test(data.text);
      const blocks: ContentEditorBlock[] = isCodeLike
        ? [{ id: uuid(), type: 'code', content: [createNgsHeadlessEditorText(data.text)], attrs: { settings: { language: 'none' } } }]
        : (lines.length === 1 ? lines : lines.filter(line => line.trim())).map(line => ({
            id: uuid(), type: 'paragraph', content: [createNgsHeadlessEditorText(line)]
          }));
      imported = { version: 1, blocks };
    }
    if (!imported?.blocks.length) return false;
    try {
      this.applyImport(imported, { mode: 'insert', target });
      return true;
    } catch {
      // The document or destination may have changed while waiting for access.
      return false;
    }
  }
}
