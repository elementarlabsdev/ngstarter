import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VideoPlayer } from './video-player';

describe('VideoPlayer', () => {
  let component: VideoPlayer;
  let fixture: ComponentFixture<VideoPlayer>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VideoPlayer]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VideoPlayer);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows one loading indicator and removes playback controls on error', () => {
    const host: HTMLElement = fixture.nativeElement;
    component.error.set(null);
    component.loaded.set(false);
    fixture.detectChanges();
    expect(host.querySelectorAll('ngs-progress-spinner')).toHaveLength(1);
    expect(host.querySelector('.play-button ngs-progress-spinner')).not.toBeNull();
    fixture.componentRef.setInput('showPlayButton', false);
    fixture.detectChanges();
    expect(host.querySelectorAll('ngs-progress-spinner')).toHaveLength(1);
    fixture.componentRef.setInput('showPlayButton', true);
    component.loaded.set(true);
    fixture.detectChanges();
    expect(host.querySelector('ngs-progress-spinner')).toBeNull();
    expect(host.querySelector('.play-button ngs-icon')).not.toBeNull();
    component.error.set(new Error('Unavailable'));
    fixture.detectChanges();
    expect(host.querySelector('.play-button')).toBeNull();
    expect(host.querySelector('.error-container')).not.toBeNull();
  });

  it('keeps a drag in control of playback until release outside the slider', () => {
    fixture.componentRef.setInput('showControlsOnStart', true);
    component.duration.set(20);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const video = root.querySelector('video')!;
    const slider = root.querySelector('ngs-slider')!;
    const track = slider.querySelector('.ngs-slider-track')!;
    const knob = slider.querySelector<HTMLElement>('.ngs-slider-visual-thumb')!;
    vi.spyOn(track, 'getBoundingClientRect').mockReturnValue(new DOMRect(10, 10, 200, 6));
    let playbackTime = 0;
    Object.defineProperty(video, 'currentTime', {
      configurable: true,
      get: () => playbackTime,
      set: (seconds: number) => playbackTime = seconds
    });
    slider.dispatchEvent(new MouseEvent('mousedown', { clientX: 160, clientY: 13, cancelable: true }));
    expect(playbackTime).toBe(15);
    const doc = slider.ownerDocument;
    doc.dispatchEvent(new MouseEvent('mousemove', { clientX: 60, clientY: 90 }));
    expect(playbackTime).toBe(5);
    playbackTime = 6;
    video.dispatchEvent(new Event('timeupdate'));
    fixture.detectChanges();
    expect(component.currentTime()).toBe(5);
    expect(knob.style.left).toBe('25%');
    doc.dispatchEvent(new MouseEvent('mouseup'));
    expect(playbackTime).toBe(5);
    playbackTime = 5.25;
    video.dispatchEvent(new Event('timeupdate'));
    expect(component.currentTime()).toBe(5.25);
  });

  it('resumes time updates if the seek control disappears during a drag', () => {
    fixture.componentRef.setInput('showControlsOnStart', true);
    component.duration.set(20);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const video = root.querySelector('video')!;
    root.querySelector('ngs-slider')!.dispatchEvent(new MouseEvent('mousedown', { clientX: 50 }));
    fixture.componentRef.setInput('showDurationSlider', false);
    fixture.detectChanges();
    Object.defineProperty(video, 'currentTime', { configurable: true, value: 9 });
    video.dispatchEvent(new Event('timeupdate'));
    expect(component.currentTime()).toBe(9);
  });

  it('should not toggle play when disableClickToPlay is true and container is clicked', () => {
    const togglePlaySpy = vi.spyOn(component, 'togglePlay').mockImplementation(() => {});
    fixture.componentRef.setInput('disableClickToPlay', true);
    fixture.detectChanges();

    const container = fixture.nativeElement.querySelector('.video-container');
    container.click();

    expect(togglePlaySpy).not.toHaveBeenCalled();
  });

  it('should toggle play when disableClickToPlay is false and container is clicked', () => {
    const togglePlaySpy = vi.spyOn(component, 'togglePlay').mockImplementation(() => {});
    fixture.componentRef.setInput('disableClickToPlay', false);
    fixture.detectChanges();

    const container = fixture.nativeElement.querySelector('.video-container');
    container.click();

    expect(togglePlaySpy).toHaveBeenCalled();
  });

  it('should emit onLoaded when data is loaded', () => {
    const onLoadedSpy = vi.spyOn(component.onLoaded, 'emit');
    // @ts-ignore - accessing private for testing
    component.onLoadedData();
    expect(onLoadedSpy).toHaveBeenCalled();
  });

  it('falls back to the video frame when the poster fails and accepts another poster', () => {
    const host: HTMLElement = fixture.nativeElement;
    fixture.componentRef.setInput('thumbnailUrl', 'data:image/png;base64,AAAA');
    fixture.detectChanges();
    host.querySelector('img')!.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(host.querySelector('img')).toBeNull();
    expect(host.querySelector('.error-container')).toBeNull();
    fixture.componentRef.setInput('thumbnailUrl', 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg"/>');
    fixture.detectChanges();
    expect(host.querySelector('img')).not.toBeNull();
  });

  it('switches between buffering, playback, pause and replay without duplicate controls', () => {
    const host: HTMLElement = fixture.nativeElement;
    const video = host.querySelector('video')!;
    const dispatch = (event: string) => {
      video.dispatchEvent(new Event(event));
      fixture.detectChanges();
    };
    component.loaded.set(true);
    dispatch('play');
    dispatch('waiting');
    expect(host.querySelectorAll('ngs-progress-spinner')).toHaveLength(1);
    expect(host.querySelector('.play-button')).toBeNull();
    dispatch('playing');
    expect(host.querySelector('ngs-progress-spinner')).toBeNull();
    dispatch('pause');
    expect(host.querySelector('.play-button')?.getAttribute('aria-label')).toBe('Play');
    dispatch('ended');
    expect(host.querySelector('.play-button')?.getAttribute('aria-label')).toBe('Replay');
    dispatch('play');
    expect(host.querySelector('.play-button')).toBeNull();
    dispatch('pause');
    expect(host.querySelector('.play-button')?.getAttribute('aria-label')).toBe('Play');
  });
});
