import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { ImageDesignerService } from '../image-designer.service';
import { ImageDesigner } from './image-designer';

describe('Image designer fonts', () => {
  afterEach(() => vi.restoreAllMocks());

  it('uses the configured family for each new text layer', () => {
    TestBed.configureTestingModule({ imports: [ImageDesigner], providers: [provideHttpClient()] });
    const fixture = TestBed.createComponent(ImageDesigner);
    const designer = fixture.componentInstance;
    const add = vi.spyOn(designer.designerService, 'addLayer').mockResolvedValue(undefined);

    void designer.addHeader();
    fixture.componentRef.setInput('defaultFont', 'Open Sans');
    void designer.addHeader();
    void designer.addSubheader();
    void designer.addBodyText();
    expect(add.mock.calls.map(([layer]) => layer['fontFamily'])).toEqual([
      'Manrope', 'Open Sans', 'Open Sans', 'Open Sans',
    ]);
  });

  it('reuses a local font without adding a remote stylesheet', async () => {
    const service = TestBed.inject(ImageDesignerService);
    const face = new FontFace('Manrope', 'local("Manrope")');
    const load = vi.spyOn(document.fonts, 'load').mockResolvedValue([face]);
    const append = vi.spyOn(document.head, 'appendChild');
    await service.loadFont('Manrope');
    await service.loadFont('Manrope');
    expect(load).toHaveBeenCalledExactlyOnceWith('1em "Manrope"');
    expect(append).not.toHaveBeenCalledWith(expect.any(HTMLLinkElement));
  });

  it('never applies zero, negative or fractional canvas dimensions', () => {
    TestBed.configureTestingModule({ imports: [ImageDesigner], providers: [provideHttpClient()] });
    const designer = TestBed.createComponent(ImageDesigner).componentInstance;
    const resize = vi.spyOn(designer.designerService, 'updateSize');
    for (const [width, height] of [[0, 400], [460, -1], [460.5, 400], [460, NaN]]) {
      designer.resizeWidth.set(width);
      designer.resizeHeight.set(height);
      expect(designer.validSize()).toBe(false);
      designer.applyResize();
    }
    expect(resize).not.toHaveBeenCalled();
    designer.resizeWidth.set(460);
    designer.resizeHeight.set(400);
    expect(designer.validSize()).toBe(true);
  });
});
