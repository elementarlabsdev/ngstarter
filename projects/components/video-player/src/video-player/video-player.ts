import {
  AfterViewInit,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  linkedSignal,
  OnDestroy,
  signal,
  viewChild,
  ChangeDetectionStrategy, untracked, booleanAttribute, output, PLATFORM_ID
} from '@angular/core';
import videojs from 'video.js';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Icon } from '@ngstarter-ui/components/icon';
import { Button } from '@ngstarter-ui/components/button';
import { Menu, MenuItem, MenuTrigger } from '@ngstarter-ui/components/menu';
import { Slider, SliderThumb } from '@ngstarter-ui/components/slider';
import { ProgressSpinner } from '@ngstarter-ui/components/spinner';
import { fromEvent, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { VideoPlayerService } from '../video-player.service';

export type VideoPlayerOrientation = 'landscape' | 'portrait' | 'square' | string;

@Component({
  selector: 'ngs-video-player',
  exportAs: 'ngsVideoPlayer',
  standalone: true,
  imports: [
    Icon,
    Button,
    Slider,
    SliderThumb,
    Menu,
    MenuItem,
    MenuTrigger,
    ProgressSpinner
  ],
  templateUrl: './video-player.html',
  styleUrl: './video-player.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'class': 'ngs-video-player not-prose',
    '[class.aspect-video]': 'finalOrientation() === "landscape"',
    '[class.aspect-square]': 'finalOrientation() === "square"',
    '[class.aspect-portrait]': 'finalOrientation() === "portrait"',
    '[class.is-loaded]': 'loaded()'
  }
})
export class VideoPlayer implements AfterViewInit, OnDestroy {
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly videoPlayerService = inject(VideoPlayerService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  src = input<string | null>(null);
  thumbnailUrl = input<string | null | undefined>(null);
  protected readonly poster = linkedSignal(this.thumbnailUrl);
  payload = input<any | null>(null);
  orientation = input<VideoPlayerOrientation | undefined>(undefined);
  autoPlay = input(false, {
    transform: booleanAttribute
  });
  readonly showControlsOnStart = input(false, { transform: booleanAttribute });

  protected formatTime(seconds: number): string {
    const time = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
    return String(Math.floor(time / 60)).padStart(2, '0') + ':' + String(time % 60).padStart(2, '0');
  }

  showPlayButton = input(true, {
    transform: booleanAttribute
  });
  showSpeaker = input(true, {
    transform: booleanAttribute
  });
  showFullscreen = input(true, {
    transform: booleanAttribute
  });
  showDurationSlider = input(true, {
    transform: booleanAttribute
  });
  disableClickToPlay = input(false, {
    transform: booleanAttribute
  });
  muted = input(false, {
    transform: booleanAttribute
  });
  withCredentials = input(false, {
    transform: booleanAttribute
  });

  videoContainer = viewChild.required<ElementRef<HTMLDivElement>>('videoContainer');
  protected readonly playbackSpeed = signal(1);

  protected setPlaybackSpeed(rate: number): void {
    if (this.player) {
      this.player.playbackRate(rate);
    } else if (this.videoElement) {
      this.videoElement.defaultPlaybackRate = rate;
      this.videoElement.playbackRate = rate;
    } else {
      return;
    }
    this.playbackSpeed.set(rate);
  }

  private videoElement: HTMLVideoElement | null = null;
  loaded = signal(false);
  private readonly waiting = signal(false);
  protected readonly ended = signal(false);
  readonly isLoading = computed(() => (!this.loaded() || this.waiting()) && !this.error());
  isPlaying = signal(false);
  isPaused = computed(() => !this.isPlaying());
  hasStarted = signal(false);
  currentTime = signal(0);
  private readonly seekSlider = viewChild(Slider);
  protected readonly scrubbing = linkedSignal({ source: this.seekSlider, computation: () => false });
  duration = signal(0);
  volume = signal(1);
  isMuted = signal(false);
  isFullscreen = signal(false);
  error = signal<any>(null);

  onPlay = output<void>({ alias: 'play' });
  onPause = output<void>({ alias: 'pause' });
  onEnded = output<void>({ alias: 'ended' });
  onLoaded = output<void>({ alias: 'loaded' });
  onError = output<any>({ alias: 'error' });

  finalOrientation = computed(() => {
    return this.orientation() || this.payload()?.orientation;
  });

  private player: any | null = null;
  private readonly elementEventsCleanup$ = new Subject<void>();

  private isViewInitialized = false;

  constructor() {
    effect(() => {
      this.isMuted.set(this.muted());
    });

    effect(() => {
      const src = this.src();

      if (this.isViewInitialized) {
        untracked(() => {
          this.currentTime.set(0);
          this.duration.set(0);
          this.waiting.set(false);
          this.ended.set(false);
          this.loaded.set(false);
          this.isPlaying.set(false);
          this.hasStarted.set(false);
          this.error.set(null);
          if (src) {
            this.updateSrc(src);
          } else {
            this.initPlayer();
          }
        });
      }
    });

    effect(() => {
      const isMuted = this.isMuted();

      if (this.videoElement) {
        this.videoElement.muted = isMuted;
      }
    });

    effect(() => {
      const isPlaying = this.isPlaying();

      if (isPlaying) {
        untracked(() => {
          this.videoPlayerService.setActivePlayer(this);
        });
      }
    });
  }

  ngAfterViewInit() {
    if (this.isBrowser) {
      this.isViewInitialized = true;
      this.initPlayer();
    }
  }

  private onLoadedData = () => {
    this.waiting.set(false);
    if (this.loaded()) return;
    this.loaded.set(true);
    if (this.videoElement && this.duration() === 0) {
      const nativeDuration = this.videoElement.duration;
      if (nativeDuration && !isNaN(nativeDuration)) {
        this.duration.set(nativeDuration);
      }
    }
    this.onLoaded.emit();
  };

  private onTimeUpdate = () => {
    // While scrubbing, the thumb owns the timeline even between pointer moves.
    if (this.scrubbing() || this.videoElement?.seeking) return;
    const time = this.player?.currentTime() ?? this.videoElement?.currentTime;
    if (!Number.isFinite(time)) return;
    this.currentTime.set(time);
    if (time > 0.1) this.hasStarted.set(true);
  };

  private onLoadedMetadata = () => {
    if (this.playbackSpeed() !== 1) {
      this.setPlaybackSpeed(this.playbackSpeed());
    }
    if (this.player) {
      this.duration.set(Number.isFinite(this.player.duration()) ? this.player.duration() : 0);
      return;
    }
    if (this.videoElement) {
      this.duration.set(Number.isFinite(this.videoElement.duration) ? this.videoElement.duration : 0);
    }
  };

  private onPlayInternal = () => {
    this.ended.set(false);
    this.isPlaying.set(true);
    // Explicitly set hasStarted to true when playback actually begins
    if (!this.hasStarted()) {
      this.hasStarted.set(true);
    }
  };

  private onEndedInternal = () => {
    this.onPauseInternal();
    this.ended.set(true);
    this.onEnded.emit();
  };

  private onPauseInternal = () => {
    this.waiting.set(false);
    this.isPlaying.set(false);
    this.videoPlayerService.clearActivePlayer(this);
    // Note: we don't reset hasStarted on pause
  };

  private setupEvents() {
    if (!this.videoElement) {
      return;
    }

    this.elementEventsCleanup$.next();
    const nativeElement = this.videoElement;

    // If the video is already loaded or in a state where it can be played, trigger onLoadedData
    if (nativeElement.readyState >= 2) {
      setTimeout(() => {
        this.onLoadedData();
        this.onLoadedMetadata();
      });
    }

    fromEvent(nativeElement, 'waiting')
      .pipe(takeUntil(this.elementEventsCleanup$), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.waiting.set(true));

    fromEvent(nativeElement, 'seeked')
      .pipe(takeUntil(this.elementEventsCleanup$), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.waiting.set(false);
        if (!nativeElement.ended) this.ended.set(false);
      });

    fromEvent(nativeElement, 'loadeddata')
      .pipe(
        takeUntil(this.elementEventsCleanup$),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        this.onLoadedData();
      });

    fromEvent(nativeElement, 'canplay')
      .pipe(
        takeUntil(this.elementEventsCleanup$),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        this.onLoadedData();
      });

    fromEvent(nativeElement, 'error')
      .pipe(
        takeUntil(this.elementEventsCleanup$),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((e) => {
        // If Video.js is active, ignore native element errors as they might be redundant or misleading
        if (this.player) {
          return;
        }
        const error = (nativeElement).error;
        console.error('VideoPlayer: element error', error);
        this.onPauseInternal();
        this.error.set(error);
        this.onError.emit(error);
      });

    fromEvent(nativeElement, 'timeupdate')
      .pipe(
        takeUntil(this.elementEventsCleanup$),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => this.onTimeUpdate());

    fromEvent(nativeElement, 'loadedmetadata')
      .pipe(
        takeUntil(this.elementEventsCleanup$),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => this.onLoadedMetadata());

    fromEvent(nativeElement, 'play')
      .pipe(
        takeUntil(this.elementEventsCleanup$),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        this.onPlayInternal();
        if (!this.player) this.onPlay.emit();
      });

    fromEvent(nativeElement, 'playing')
      .pipe(
        takeUntil(this.elementEventsCleanup$),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        this.waiting.set(false);
        this.onPlayInternal();
      });

    fromEvent(nativeElement, 'pause')
      .pipe(
        takeUntil(this.elementEventsCleanup$),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        this.onPauseInternal();
        if (!this.player) this.onPause.emit();
      });

    fromEvent(nativeElement, 'ended')
      .pipe(
        takeUntil(this.elementEventsCleanup$),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        if (!this.player) this.onEndedInternal();
      });

    fromEvent(this.document, 'fullscreenchange')
      .pipe(
        takeUntil(this.elementEventsCleanup$),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => this.onFullscreenChange());
  }

  private onFullscreenChange = () => {
    this.isFullscreen.set(this.document.fullscreenElement === this.videoContainer().nativeElement);
  };

  toggleFullscreen() {
    const container = this.videoContainer().nativeElement;
    if (!container) return;

    if (!this.document.fullscreenElement) {
      container.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable full-screen mode: ${err.message}`);
      });
    } else {
      this.document.exitFullscreen();
    }
  }

  pause() {
    if (this.player) {
      this.player.pause();
    } else if (this.videoElement) {
      this.videoElement.pause();
    }
  }

  togglePlay() {
    if (this.error()) {
      return;
    }

    if (this.player) {
      if (this.player.paused()) {
        const playPromise = this.player.play();
        if (playPromise !== undefined && typeof playPromise.then === 'function') {
          playPromise.then(() => {
            this.hasStarted.set(true);
            this.videoPlayerService.setActivePlayer(this);
          }).catch((err: any) => {
            console.error('VideoPlayer: error attempting to play video via player:', err);
          });
        } else {
          this.hasStarted.set(true);
          this.videoPlayerService.setActivePlayer(this);
        }
      } else {
        this.player.pause();
      }
      return;
    }

    if (this.videoElement) {
      if (this.videoElement.paused) {
        // If it's the first play, we might need to initialize video.js
        // but if the user wants it "like this" with [src], let's try native play first
        const playPromise = this.videoElement.play();
        if (playPromise !== undefined && typeof playPromise.then === 'function') {
          playPromise.then(() => {
            this.hasStarted.set(true);
            this.videoPlayerService.setActivePlayer(this);
          }).catch(err => {
            console.error('VideoPlayer: error attempting to play video via native element:', err);
            // Fallback to initPlayer if native play fails (e.g. needs video.js)
            this.initPlayer().then(() => {
              if (this.player) {
                this.player.play().catch((e: any) => console.error('VideoPlayer: retry play failed', e));
              }
            });
          });
        } else {
          this.hasStarted.set(true);
          this.videoPlayerService.setActivePlayer(this);
        }
      } else {
        this.videoElement.pause();
      }
    }
  }

  protected captureSeekPointer(event: PointerEvent): void {
    // Releasing over the video must still send the click to the controls.
    if (event.isPrimary && event.button === 0) {
      (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    }
  }

  protected setScrubbing(dragging: boolean): void {
    this.scrubbing.set(dragging);
    // Playback can advance while the pointer rests at the selected position.
    if (!dragging && this.videoElement && !this.videoElement.seeking &&
        Math.abs(this.videoElement.currentTime - this.currentTime()) > 0.05) {
      this.seek(this.currentTime());
    }
  }

  seek(position: number | Event): void {
    if (this.error()) return;
    const seconds = typeof position === 'number'
      ? position
      : Number((position.target as HTMLInputElement | null)?.value);
    if (!Number.isFinite(seconds)) return;

    this.ended.set(false);
    this.currentTime.set(seconds);
    if (this.player) {
      this.player.currentTime(seconds);
    } else if (this.videoElement) {
      this.videoElement.currentTime = seconds;
    }
  }

  toggleMute() {
    if (this.player) {
      const isMuted = !this.player.muted();
      this.player.muted(isMuted);
      this.isMuted.set(isMuted);
    } else if (this.videoElement) {
      this.videoElement.muted = !this.videoElement.muted;
      this.isMuted.set(this.videoElement.muted);
    }

    if (!this.hasStarted()) {
      this.togglePlay();
    }
  }

  private async initPlayer() {
    if (!this.isViewInitialized || !this.isBrowser) {
      return;
    }

    if (!this.videoElement) {
      this.videoElement = this.document.createElement('video');
      this.videoElement.className = 'video-js not-prose w-full h-full object-contain relative z-[1] block';
      this.videoContainer().nativeElement.prepend(this.videoElement);
      this.setupEvents();
    }

    const src = this.src();
    if (!src) {
      if (this.player) {
        this.player.dispose();
        this.player = null;
        this.videoElement = null;
      } else if (this.videoElement) {
        this.videoElement.removeAttribute('src');
      }
      return;
    }

    const finalSrc = src as string;
    const autoPlay = this.autoPlay();

    if (this.player) {
      const el = this.videoElement;
      this.player.dispose();
      this.player = null;

      // After dispose(), video.js removes the element from DOM.
      // We also need to make sure we don't have any dangling references or pending browser actions
      if (el) {
        try {
          el.removeAttribute('src');
          el.load();
        } catch (e) {}
      }

      this.videoElement = this.document.createElement('video');
      this.videoElement.className = 'video-js not-prose w-full h-full object-contain relative z-[1] block';
      this.videoContainer().nativeElement.prepend(this.videoElement);
      this.setupEvents();
    }

    this.error.set(null);

    const type = finalSrc.split('?')[0].toLowerCase().endsWith('.m3u8') ? 'application/x-mpegURL' : undefined;

    const options = {
      autoplay: autoPlay,
      muted: this.muted(),
      controls: false,
      controlBar: false,
      bigPlayButton: false,
      errorDisplay: false,
      textTrackSettings: false,
      fluid: false,
      responsive: false,
      html5: {
        vhs: {
          withCredentials: this.withCredentials()
        }
      },
      sources: [{
        src: finalSrc,
        type: type
      }]
    };

    this.player = videojs(this.videoElement, options, () => {
      if (autoPlay) {
        this.videoPlayerService.setActivePlayer(this);
      }
      // The player can be ready before the first video frame is available.
      if (this.player?.readyState() >= 2) {
        this.onLoadedMetadata();
        this.onLoadedData();
      }

      // Ensure the video element inside is actually visible
      const tech = this.videoElement?.querySelector('.vjs-tech');
      if (tech) {
        (tech as HTMLElement).style.display = 'block';
      }
    });

    // Make sure we have a way to see the video if it's already there
    this.videoElement.style.display = 'block';

    this.player.on('loadeddata', () => {
      this.onLoadedData();
      this.onLoadedMetadata();
      // If it was supposed to autoplay but hadn't yet, try again
      if (this.autoPlay() && this.player.paused()) {
        this.player.play().catch(() => {});
      }
    });
    this.player.on('canplay', () => this.onLoadedData());
    this.player.on('timeupdate', () => this.onTimeUpdate());
    this.player.on('loadedmetadata', () => this.onLoadedMetadata());
    this.player.on('play', () => {
      this.onPlayInternal();
      this.onPlay.emit();
    });
    this.player.on('waiting', () => this.waiting.set(true));
    this.player.on('playing', () => {
      this.waiting.set(false);
      this.onPlayInternal();
    });
    this.player.on('pause', () => {
      this.onPauseInternal();
      this.onPause.emit();
    });
    this.player.on('ended', this.onEndedInternal);
    this.player.on('error', (e: any) => {
      const error = this.player.error();
      console.error('VideoPlayer: player error', error);
      this.onPauseInternal();
      this.error.set(error);
      this.onError.emit(error);
    });
  }

  private async updateSrc(src: string) {
    if (this.player) {
      const type = src.split('?')[0].toLowerCase().endsWith('.m3u8') ? 'application/x-mpegURL' : undefined;

      this.player.src({ src, type });
      if (this.autoPlay()) {
        this.player.play().catch(() => {});
        this.videoPlayerService.setActivePlayer(this);
      }
    } else {
      this.initPlayer();
    }
  }

  ngOnDestroy() {
    this.videoPlayerService.clearActivePlayer(this);
    this.elementEventsCleanup$.next();
    this.elementEventsCleanup$.complete();

    if (this.player) {
      const el = this.videoElement;
      this.player.dispose();
      this.player = null;

      if (el) {
        try {
          el.removeAttribute('src');
          el.load();
        } catch (e) {}
      }
    }
  }
}
