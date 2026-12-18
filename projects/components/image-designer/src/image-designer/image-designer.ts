import { CdkDragDrop, CdkDropList, CdkDrag, CdkDragPlaceholder } from '@angular/cdk/drag-drop';
import {
  afterNextRender,
  AfterViewInit,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  OnDestroy,
  signal,
  viewChild,
  effect,
  PLATFORM_ID, OnInit, forwardRef, output, booleanAttribute, untracked,
  DestroyRef, numberAttribute,
  ChangeDetectionStrategy
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { debounceTime, isObservable, Observable } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Layout, LayoutContent, LayoutHeader, LayoutSidebar } from '@ngstarter-ui/components/layout';
import { Toolbar, ToolbarSpacer, ToolbarTitle } from '@ngstarter-ui/components/toolbar';
import { Button } from '@ngstarter-ui/components/button';
import { Divider } from '@ngstarter-ui/components/divider';
import { Icon } from '@ngstarter-ui/components/icon';
import {
  TabPanel,
  TabPanelAside,
  TabPanelAsideContentDirective,
  TabPanelContent,
  TabPanelItem, TabPanelItemIconDirective, TabPanelItemText, TabPanelNav
} from '@ngstarter-ui/components/tab-panel';
import {
  UploadFileSelectedEvent,
  UploadTriggerDirective
} from '@ngstarter-ui/components/upload';
import { List, ListItem, ListItemLine } from '@ngstarter-ui/components/list';
import { ProgressSpinner } from '@ngstarter-ui/components/spinner';
import { ImageDesignerService } from '../image-designer.service';
import {
  ElementConfig,
  LayerConfig,
  PhotosDataSource,
  ImageDesignerPhoto,
  AssetsDataSource,
  ImagePresetCategory,
  ImageSize,
  ImageDesignerUploadFn,
  ImageDesignerSnapshot
} from '../types';
import { createDefaultPhotosDataSource } from '../default-photos-data-source';
import { FormsModule } from '@angular/forms';
import { Tab, TabGroup } from '@ngstarter-ui/components/tabs';
import { ColorSwitcher } from '@ngstarter-ui/components/color-switcher';
import {
  Accordion,
  ExpansionPanel,
  ExpansionPanelHeader,
  ExpansionPanelTitle
} from '@ngstarter-ui/components/expansion';
import { FormField, Label } from '@ngstarter-ui/components/form-field';
import { Input } from '@ngstarter-ui/components/input';
import { Option, Select } from '@ngstarter-ui/components/select';
import { ScrollbarArea } from '@ngstarter-ui/components/scrollbar-area';
import { SVG_PATTERNS } from '../patterns';
import { SVG_ELEMENTS } from '../elements';
import { PRESET_CATEGORIES } from '../presets';
import { CdkPortalOutlet, ComponentPortal, Portal } from '@angular/cdk/portal';
import { IMAGE_DESIGNER } from '../tokens';
import { Settings } from '../settings/settings';
import { Effects } from '../effects/effects';

@Component({
  selector: 'ngs-image-designer',
  exportAs: 'ngsImageDesigner',
  imports: [
    Layout,
    LayoutSidebar,
    LayoutContent,
    LayoutHeader,
    Toolbar,
    Button,
    ToolbarSpacer,
    Divider,
    Icon,
    ToolbarTitle,
    TabPanel,
    TabPanelAside,
    TabPanelAsideContentDirective,
    TabPanelContent,
    TabPanelItem,
    TabPanelItemIconDirective,
    TabPanelItemText,
    TabPanelNav,
    List,
    ListItem,
    ListItemLine,
    CdkDropList,
    CdkDrag,
    CdkDragPlaceholder,
    TabGroup,
    Tab,
    Accordion,
    ExpansionPanel,
    ExpansionPanelHeader,
    ExpansionPanelTitle,
    FormField,
    Label,
    Input,
    Select,
    Option,
    ColorSwitcher,
    ScrollbarArea,
    CdkPortalOutlet,
    UploadTriggerDirective,
    ProgressSpinner,
    FormsModule,
  ],
  providers: [
    ImageDesignerService,
    {
      provide: IMAGE_DESIGNER,
      useExisting: forwardRef(() => ImageDesigner)
    }
  ],
  templateUrl: './image-designer.html',
  styleUrl: './image-designer.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  host: {
    'class': 'ngs-image-designer',
    '(keydown)': 'onKeyDown($event)'
  }
})
export class ImageDesigner implements AfterViewInit, OnDestroy, OnInit {
  private readonly http = inject(HttpClient);
  private readonly destroyRef = inject(DestroyRef);
  designerService = inject(ImageDesignerService);
  isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly canvasContainer = viewChild<ElementRef<HTMLDivElement>>('canvasContainer');

  title = input('');
  imageSize = input({
    width: 700,
    height: 400
  });
  defaultFont = input<string>(ImageDesignerService.defaultFontFamily);
  scale = input(1);
  minScale = input(0.1);
  maxScale = input(3);
  showGuidelines = input(true);
  snapToShapes = input(true);
  snapToStageCenter = input(true);
  snapToStageBorders = input(true);
  guidelineColor = input('');
  snapRange = input(5);
  showDownloadButton = input(true, {
    transform: booleanAttribute
  });
  uploadFn = input<ImageDesignerUploadFn>();
  snapshot = input<ImageDesignerSnapshot>();
  snapshotChanged = output<ImageDesignerSnapshot>();
  photosDataSource = input<PhotosDataSource>();
  assetsDataSource = input<AssetsDataSource>();
  historyLimit = input(50, {
    transform: numberAttribute
  });

  activeItemId = signal<string | null>('text');
  elements = signal<ElementConfig[]>(SVG_ELEMENTS);
  photos = signal<ImageDesignerPhoto[]>([]);
  assets = signal<ImageDesignerPhoto[]>([]);
  photosFilter = signal('');
  assetsFilter = signal('');
  uploadedImages = signal<ImageDesignerPhoto[]>([]);
  isUploading = signal(false);
  uploadPreview = signal<string | null>(null);
  photosPage = signal(1);
  assetsPage = signal(1);
  isLoadingPhotos = signal(false);
  isLoadingAssets = signal(false);
  hasMoreAssets = signal(true);
  hasMorePhotos = signal(true);

  resizeWidth = signal(0);
  resizeHeight = signal(0);
  readonly validSize = computed(() => [this.resizeWidth(), this.resizeHeight()]
    .every(value => Number.isSafeInteger(value) && value > 0));
  resizeUnit = signal('px');
  presetCategories = signal<ImagePresetCategory[]>(PRESET_CATEGORIES);

  readonly presetColors = signal<string[]>([]);
  private readonly gradientStops = signal<string[][]>([]);
  background = signal([]);
  resize = signal([]);


  displayScale = this.designerService.scale;
  zoomPercentage = computed(() => (this.displayScale() * 100).toFixed(0));

  layersFromService = this.designerService.layers;
  selectedLayerId = this.designerService.selectedLayerId;

  presetPatterns = signal([
    ...SVG_PATTERNS.map(svg => `data:image/svg+xml;base64,${btoa(svg)}`),
  ]);

  presetGradients = computed(() => {
    const { width, height } = this.designerService.canvasSize();
    const isLandscape = width >= height;

    return this.gradientStops().map(([c1, c2]) => ({
      x0: 0,
      y0: 0,
      x1: isLandscape ? width : 0,
      y1: isLandscape ? 0 : height,
      colorStops: [0, c1, 1, c2],
      css: `linear-gradient(${isLandscape ? '90deg' : '180deg'}, ${c1}, ${c2})`
    }));
  });

  settingsPortal = signal<Portal<any> | null>(null);
  effectsPortal = signal<Portal<any> | null>(null);

  openEffects() {
    this.effectsPortal.set(new ComponentPortal(Effects));
  }

  constructor() {
    const host = inject(ElementRef<HTMLElement>);
    afterNextRender(() => {
      // Konva needs resolved color values when exporting a drawing.
      const styles = getComputedStyle(host.nativeElement);
      const values = (token: string) => styles.getPropertyValue(token).trim().split(/\s+/).filter(Boolean);
      this.presetColors.set(values('--ngs-designer-colors'));
      const stops = values('--ngs-designer-gradient-stops');
      this.gradientStops.set(stops.flatMap((stop, index) =>
        index % 2 ? [[stops[index - 1], stop]] : []));
    });
    effect(() => {
      const canvas = this.designerService.canvasSize();
      const size = canvas.width ? canvas : this.imageSize();
      this.resizeWidth.set(size.width);
      this.resizeHeight.set(size.height);
    });

    this.designerService.change$.pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(() => {
      this.snapshotChanged.emit(this.designerService.getSnapshot());
    });

    effect(() => {
      const scale = this.scale();
      untracked(() => this.designerService.setScale(scale));
    });
    effect(() => {
      const min = this.minScale();
      const max = this.maxScale();
      untracked(() => this.designerService.setMinMaxScale(min, max));
    });
    effect(() => {
      this.designerService.updateSnapSettings({
        showGuidelines: this.showGuidelines(),
        snapToShapes: this.snapToShapes(),
        snapToStageCenter: this.snapToStageCenter(),
        snapToStageBorders: this.snapToStageBorders(),
        guidelineColor: this.guidelineColor(),
        snapRange: this.snapRange()
      });
    });

    effect(() => {
      const selectedId = this.selectedLayerId();
      if (selectedId) {
        this.settingsPortal.set(new ComponentPortal(Settings));
      } else {
        this.settingsPortal.set(null);
        this.effectsPortal.set(null);
      }
    });

    effect(() => {
      if (this.activeItemId() === 'photos' && this.photos().length === 0 && !this.isLoadingPhotos() && this.hasMorePhotos()) {
        this.loadPhotos();
      }
    });

    effect(() => {
      if ((this.activeItemId() === 'assets' || this.activeItemId() === 'upload') && this.assets().length === 0 && !this.isLoadingAssets() && this.hasMoreAssets()) {
        this.loadAssets();
      }
    });

    effect(() => {
      this.photosFilter();
      untracked(() => {
        if (this.activeItemId() === 'photos') {
          this.photos.set([]);
          this.photosPage.set(1);
          this.hasMorePhotos.set(true);
          this.loadPhotos();
        }
      });
    });

    effect(() => {
      this.assetsFilter();
      untracked(() => {
        if (this.activeItemId() === 'assets' || this.activeItemId() === 'upload') {
          this.assets.set([]);
          this.assetsPage.set(1);
          this.hasMoreAssets.set(true);
          this.loadAssets();
        }
      });
    });

    effect(() => {
      const snapshot = this.snapshot();

      if (snapshot && this.designerService.isInitialized()) {
        const nextVersion = snapshot.version ?? 0;
        const currentVersion = this.designerService.currentSnapshotVersion;

        if (nextVersion !== currentVersion) {
          console.log(`Snapshot version: ${nextVersion}, Designer version: ${currentVersion}`);
          console.log(`Snapshot version changed, loading new snapshot`);
          this.designerService.loadSnapshot(snapshot, true);
        }
      }
    });
  }

  ngOnInit() {
    this.designerService.historyLimit = this.historyLimit();
    if (this.assets().length > 0) {
      this.uploadedImages.set([...this.assets()]);
    }
  }

  onFileSelected(event: UploadFileSelectedEvent) {
    if (event.files.length > 0) {
      const file = event.files[0];
      const uploadFn = this.uploadFn();

      if (uploadFn) {
        const result = uploadFn(file);
        this.isUploading.set(true);

        const handleSuccess = async (result: any) => {
          let photo: ImageDesignerPhoto;
          if (typeof result === 'string') {
            const dimensions = await this.getImageDimensions(result);
            photo = {
              id: Math.random().toString(36).substring(7),
              url: result,
              width: dimensions.width,
              height: dimensions.height
            };
          } else {
            photo = result;
          }
          this.uploadedImages.update(images => [photo, ...images]);
          this.isUploading.set(false);
        };

        const handleError = () => {
          this.isUploading.set(false);
        };

        if (isObservable(result)) {
          result.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
            next: handleSuccess,
            error: handleError
          });
        } else if (result instanceof Promise) {
          result.then(handleSuccess).catch(handleError);
        } else {
          handleSuccess(result);
        }
      } else {
        this.fakeUpload(file);
      }
    }
  }

  private fakeUpload(file: File) {
    const reader = new FileReader();
    reader.onload = async (e: any) => {
      const url = e.target.result;
      const dimensions = await this.getImageDimensions(url);
      const photo: ImageDesignerPhoto = {
        id: Math.random().toString(36).substring(7),
        name: file.name,
        url: url,
        width: dimensions.width,
        height: dimensions.height
      };
      this.uploadedImages.update(images => [photo, ...images]);
    };
    reader.readAsDataURL(file);
  }

  private getImageDimensions(url: string): Promise<{ width: number, height: number }> {
    return new Promise(resolve => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        resolve({ width: img.width, height: img.height });
      };
      img.onerror = () => {
        resolve({ width: 0, height: 0 });
      };
      img.src = url;
    });
  }

  async addUploadedImage(photo: ImageDesignerPhoto, x = 0, y = 0) {
    const { width: canvasWidth, height: canvasHeight } = this.designerService.canvasSize();
    const url = photo.url;

    let width = canvasWidth;
    let height = canvasWidth * (photo.height / photo.width);

    if (height > canvasHeight) {
      height = canvasHeight;
      width = height * (photo.width / photo.height);
    }

    const id = await this.designerService.addLayer({
      type: 'image',
      src: url,
      name: 'Uploaded Image',
      width,
      height,
      x,
      y
    });
    if (id) {
      this.selectLayer(id);
    }
  }


  loadAssets() {
    const dataSource = this.assetsDataSource();
    if (!dataSource || this.isLoadingAssets() || !this.hasMoreAssets()) {
      return;
    }

    this.isLoadingAssets.set(true);

    const pageSize = 30;
    const page = this.assetsPage();
    const startRow = (page - 1) * pageSize;
    const endRow = page * pageSize;

    dataSource.getItems({
      startRow,
      endRow,
      page,
      pageSize,
      filterModel: this.assetsFilter(),
      successCallback: (data: ImageDesignerPhoto[], lastRow?: number) => {
        this.assets.update(assets => [...assets, ...data]);
        if (data.length === 0) {
          this.hasMoreAssets.set(false);
        }
        this.isLoadingAssets.set(false);
      },
      failCallback: () => {
        this.isLoadingAssets.set(false);
      }
    });
  }

  onAssetsScroll(event: any) {
    const element = event.target;
    if (element.scrollHeight - element.scrollTop <= element.clientHeight + 50) {
      if (!this.isLoadingAssets() && this.hasMoreAssets()) {
        this.assetsPage.update(p => p + 1);
        this.loadAssets();
      }
    }
  }


  loadPhotos() {
    if (this.isLoadingPhotos() || !this.hasMorePhotos()) return;
    this.isLoadingPhotos.set(true);

    const ds = this.photosDataSource() || this.defaultPhotosDataSource;
    const page = this.photosPage();
    const pageSize = 30;

    ds.getItems({
      startRow: (page - 1) * pageSize,
      endRow: page * pageSize,
      page: page,
      pageSize: pageSize,
      filterModel: this.photosFilter(),
      successCallback: (data: ImageDesignerPhoto[], lastRow?: number) => {
        this.photos.update(photos => [...photos, ...data]);
        if (data.length === 0) {
          this.hasMorePhotos.set(false);
        }
        this.isLoadingPhotos.set(false);
      },
      failCallback: () => {
        this.isLoadingPhotos.set(false);
      }
    });
  }

  private readonly defaultPhotosDataSource = createDefaultPhotosDataSource(this.http);

  onPhotosScroll(event: Event) {
    const target = event.target as HTMLElement;
    if (target && target.scrollHeight - target.scrollTop <= target.clientHeight + 100) {
      if (!this.isLoadingPhotos() && this.hasMorePhotos()) {
        this.photosPage.update(p => p + 1);
        this.loadPhotos();
      }
    }
  }

  async addImage(photo: ImageDesignerPhoto, x = 0, y = 0) {
    const { width: canvasWidth, height: canvasHeight } = this.designerService.canvasSize();

    let width = canvasWidth;
    let height = canvasWidth * (photo.height / photo.width);

    if (height > canvasHeight) {
      height = canvasHeight;
      width = height * (photo.width / photo.height);
    }

    const id = await this.designerService.addLayer({
      type: 'image',
      src: photo.url,
      name: photo.name,
      width,
      height,
      x,
      y
    });
    if (id) {
      this.selectLayer(id);
    }
  }

  ngAfterViewInit() {
    if (!this.isBrowser) {
      return;
    }
    const container = this.canvasContainer()?.nativeElement;
    if (!container) return;
    const observer = new ResizeObserver(() => {
      if (!container.clientWidth || !container.clientHeight) return;
      observer.disconnect();
      void this.designerService.init(
        container, this.imageSize(), this.defaultFont(), this.scale(), this.minScale(), this.maxScale()
      );
    });
    observer.observe(container);
    this.destroyRef.onDestroy(() => observer.disconnect());
  }

  ngOnDestroy() {
    this.designerService.destroy();
  }

  toggleAside() {
    this.activeItemId.set(this.activeItemId() ? null : 'text');
  }

  zoomIn() {
    this.designerService.zoomIn();
  }

  zoomOut() {
    this.designerService.zoomOut();
  }

  undo() {
    this.designerService.undo();
  }

  redo() {
    this.designerService.redo();
  }

  resetZoom() {
    const container = this.canvasContainer()?.nativeElement;
    if (container) this.designerService.fitCanvas(container);
  }

  onWheel(event: WheelEvent) {
    if (event.metaKey || event.ctrlKey) {
      // preventDefault is not allowed during event replay (e.g. during hydration).
      // EventPhase.REPLAY is 101 in Angular.
      if ((event as any).eventPhase !== 101) {
        event.preventDefault();
      }
      if (event.deltaY < 0) {
        this.zoomIn();
      } else {
        this.zoomOut();
      }
    }
  }

  onKeyDown(event: KeyboardEvent) {
    const activeElement = document.activeElement;
    const isInput = activeElement instanceof HTMLInputElement ||
                    activeElement instanceof HTMLTextAreaElement ||
                    (activeElement instanceof HTMLElement && activeElement.isContentEditable);

    if (isInput) {
      return;
    }

    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      const step = event.shiftKey ? 10 : 1;

      if (event.key === 'ArrowLeft') {
        this.designerService.moveSelectedLayers(-step, 0);
      } else if (event.key === 'ArrowRight') {
        this.designerService.moveSelectedLayers(step, 0);
      } else if (event.key === 'ArrowUp') {
        this.designerService.moveSelectedLayers(0, -step);
      } else if (event.key === 'ArrowDown') {
        this.designerService.moveSelectedLayers(0, step);
      }
    }

    if (event.key === 'Delete' || event.key === 'Backspace') {
      this.designerService.deleteSelectedLayers();
    }

    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
      event.preventDefault();
      if (event.shiftKey) {
        this.redo();
      } else {
        this.undo();
      }
    }

    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'y') {
      event.preventDefault();
      this.redo();
    }
  }

  selectLayer(id: string | null | undefined) {
    this.designerService.selectLayer(id as string | null);
  }

  toggleLayerVisibility(id: string, event: MouseEvent) {
    event.stopPropagation();
    this.designerService.toggleLayerVisibility(id);
  }

  toggleLayerLock(id: string, event: MouseEvent) {
    event.stopPropagation();
    this.designerService.toggleLayerLock(id);
  }

  deleteLayer(id: string, event: MouseEvent) {
    event.stopPropagation();
    this.designerService.deleteLayer(id);
  }

  onDragOver(event: DragEvent) {
    if (event.dataTransfer?.types.includes('application/x-ngs-text-type') ||
        event.dataTransfer?.types.includes('application/x-ngs-image-data')) {
      event.preventDefault();
      event.dataTransfer.dropEffect = 'copy';
    }
  }

  onTextDragStart(event: DragEvent, type: string) {
    event.dataTransfer?.setData('application/x-ngs-text-type', type);

    if (event.target instanceof HTMLElement) {
      const el = event.target;
      el.classList.add('is-dragging');
      setTimeout(() => el.classList.remove('is-dragging'), 0);
    }
  }

  onImageDragStart(event: DragEvent, photo: ImageDesignerPhoto | ElementConfig) {
    const data = 'url' in photo
      ? { url: photo.url, name: photo.name, width: photo.width, height: photo.height, type: 'image' }
      : { url: photo.data, name: photo.name, width: 100, height: 100, type: 'shape' };

    event.dataTransfer?.setData('application/x-ngs-image-data', JSON.stringify(data));

    if (event.target instanceof HTMLElement) {
      const el = event.target;
      el.classList.add('is-dragging');
      setTimeout(() => el.classList.remove('is-dragging'), 0);
    }
  }

  onDrop(event: DragEvent) {
    const textType = event.dataTransfer?.getData('application/x-ngs-text-type');
    const imageDataStr = event.dataTransfer?.getData('application/x-ngs-image-data');

    if (!textType && !imageDataStr) return;

    event.preventDefault();

    const container = this.canvasContainer()?.nativeElement;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const scale = this.designerService.scale();

    // Calculate position relative to the stage center
    const canvasRect = this.designerService['canvasRect'];
    if (!canvasRect) return;

    const centerX = canvasRect.x();
    const centerY = canvasRect.y();

    const x = (event.clientX - rect.left - centerX) / scale;
    const y = (event.clientY - rect.top - centerY) / scale;

    if (textType) {
      switch (textType) {
        case 'header':
          this.addHeader(x, y);
          break;
        case 'subheader':
          this.addSubheader(x, y);
          break;
        case 'body':
          this.addBodyText(x, y);
          break;
      }
    } else if (imageDataStr) {
      try {
        const data = JSON.parse(imageDataStr);
        if (data.type === 'image') {
          this.addImage({
            url: data.url,
            name: data.name,
            width: data.width,
            height: data.height,
            id: ''
          }, x, y);
        } else if (data.type === 'shape') {
          this.addShape({
            name: data.name,
            data: data.url
          }, x, y);
        }
      } catch (e) {
        console.error('Failed to parse image data', e);
      }
    }
  }

  drop(event: CdkDragDrop<LayerConfig[]>) {
    if (event.previousIndex !== event.currentIndex) {
      this.designerService.reorderLayers(event.previousIndex, event.currentIndex);
    }
  }

  download() {
    this.designerService.downloadImage();
  }

  getBase64Image(): string | undefined {
    return this.designerService.getBase64Image();
  }

  getLayerIcon(type: string | undefined): string {
    const iconMap: Record<string, string> = {
      'text': 'fluent:text-field-24-regular',
      'image': 'fluent:image-24-regular',
      'pattern': 'fluent:grid-dots-24-regular',
    };
    return iconMap[type || ''] || 'fluent:shape-subtract-24-regular';
  }

  selectedFontSize = signal(24);
  selectedFontWeight = signal(400);

  async addHeader(x = 0, y = 0) {
    const id = await this.designerService.addLayer({
      type: 'text',
      text: 'Add a heading',
      fontSize: 40,
      fontWeight: 'bold',
      fontFamily: this.defaultFont(),
      name: 'Heading',
      align: 'center',
      x,
      y
    });
    if (id) {
      this.selectLayer(id);
    }
  }

  async addSubheader(x = 0, y = 0) {
    const id = await this.designerService.addLayer({
      type: 'text',
      text: 'Add a subheading',
      fontSize: 24,
      fontWeight: '600',
      fontFamily: this.defaultFont(),
      name: 'Subheading',
      align: 'center',
      x,
      y
    });
    if (id) {
      this.selectLayer(id);
    }
  }

  async addBodyText(x = 0, y = 0) {
    const id = await this.designerService.addLayer({
      type: 'text',
      text: 'Add body text',
      fontSize: 16,
      fontFamily: this.defaultFont(),
      name: 'Body text',
      align: 'center',
      x,
      y
    });
    if (id) {
      this.selectLayer(id);
    }
  }

  async addShape(shape: ElementConfig, x = 0, y = 0) {
    const id = await this.designerService.addLayer({
      type: 'shape',
      name: shape.name,
      data: shape.data,
      width: 100,
      height: 100,
      fill: '#64748b',
      x,
      y
    });
    if (id) {
      this.selectLayer(id);
    }
  }

  setGradient(gradient: any) {
    this.designerService.setCanvasBackground({
      x0: gradient.x0,
      y0: gradient.y0,
      x1: gradient.x1,
      y1: gradient.y1,
      colorStops: gradient.colorStops
    });
  }

  setColor(color: string) {
    this.designerService.setCanvasBackground(color);
  }

  async addPattern(url: string) {
    const id = await this.designerService.addLayer({
      type: 'pattern',
      name: 'Pattern',
      patternImage: url,
      ...this.designerService.canvasSize(),
      x: 0,
      y: 0
    });
    if (id) {
      this.selectLayer(id);
    }
  }

  applyResize() {
    if (!this.validSize()) return;
    this.designerService.updateSize(this.canvasContainer()!.nativeElement, {
      width: this.resizeWidth(),
      height: this.resizeHeight()
    }, true, true);
  }

  selectPreset(preset: { width: number, height: number }) {
    this.resizeWidth.set(preset.width);
    this.resizeHeight.set(preset.height);
    this.applyResize();
  }
}
