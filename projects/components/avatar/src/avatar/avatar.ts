import {
  booleanAttribute,
  Component,
  computed,
  ElementRef,
  forwardRef,
  HostAttributeToken,
  inject,
  input,
  OnChanges,
  SimpleChanges,
  ChangeDetectionStrategy
} from '@angular/core';
import { AVATAR_ACCESSOR, AvatarAppearance, AvatarKey, AvatarPresenceIndicator, AvatarSize, AvatarVariant } from '../types';
import { AVATAR_CONFIG } from '../config';
import { AvatarGenerator, GeneratedAvatar } from './avatar-generator';

@Component({
  selector: 'ngs-avatar,[ngs-avatar]',
  exportAs: 'ngsAvatar',
  templateUrl: './avatar.html',
  styleUrl: './avatar.scss',
  providers: [
    {
      provide: AVATAR_ACCESSOR,
      useExisting: forwardRef(() => Avatar),
      multi: true
    }
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  host: {
    'class': 'ngs-avatar',
    '[attr.data-ngs-size]': 'size()',
    '[attr.role]': 'interactive() ? "button" : originalRole',
    '[attr.tabindex]': 'interactive() ? 0 : originalTabIndex',
    '(keydown)': 'onKeydown($event)',
    '[class.is-clickable]': 'clickable()',
    '[class.has-automatic-color]': '!!automaticColor()',
    '[class.has-generated-avatar]': '!!generatedAvatar()',
    '[class.is-identicon]': '!imageLoaded && generatedAvatar()?.kind === "identicon"',
    '[class.has-loaded-image]': 'image() && imageLoaded',
    '[class.is-solid]': 'variant() === "solid"',
    '[class.is-tonal]': 'variant() === "tonal"',
    '[class.is-outlined]': 'variant() === "outlined"',
    '[class.is-plain]': 'variant() === "plain"',
  }
})
export class Avatar implements OnChanges {
  private _elementRef = inject(ElementRef);
  private _config = inject(AVATAR_CONFIG, { optional: true });
  private readonly _avatarGenerator = new AvatarGenerator();

  readonly size = input<AvatarSize>();
  image = input<string>('');
  variant = input<AvatarVariant>('');
  clickable = input(false, {
    transform: booleanAttribute
  });
  label = input('');
  key = input<AvatarKey>('');
  appearance = input<AvatarAppearance | undefined>();
  backgroundColors = input<string[]>([]);
  foregroundColors = input<string[]>([]);
  alt = input('');
  automaticColor = input();
  presenceIndicator = input<AvatarPresenceIndicator>(null);

  protected readonly originalRole = inject(new HostAttributeToken('role'), { optional: true });
  protected readonly originalTabIndex = inject(new HostAttributeToken('tabindex'), { optional: true });
  protected readonly interactive = computed(() =>
    this.clickable() && !this._elementRef.nativeElement.matches('button, a[href]')
  );

  protected onKeydown(event: KeyboardEvent): void {
    if (!this.interactive() || event.target !== this._elementRef.nativeElement ||
        this._elementRef.nativeElement.getAttribute('aria-disabled') === 'true' ||
        (event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault();
    if (!event.repeat) this._elementRef.nativeElement.click();
  }

  protected imageLoaded = false;
  protected readonly generatedAvatar = computed<GeneratedAvatar | null>(() => {
    return this._avatarGenerator.generate({
      appearance: this.appearance() || this._config?.appearance || 'default',
      seed: this._seed(),
      label: this.label(),
      backgroundColors: this.backgroundColors(),
      foregroundColors: this.foregroundColors()
    });
  });

  ngOnChanges(changes: SimpleChanges) {
    if (changes['image']) {
      this.imageLoaded = false;
    }

    if (changes['automaticColor']) {
      const color = this.automaticColor();
      if (color) {
        this._setAutomaticColor(color);
      } else {
        const style = this._elementRef.nativeElement.style;
        style.removeProperty('--ngs-avatar-bg');
        style.removeProperty('--ngs-avatar-color');
      }
    }
  }

  onImageLoaded(): void {
    this.imageLoaded = true;
  }

  private _setAutomaticColor(value: unknown): void {
    if (!this.isValidHex(value)) {
      throw new Error(`Invalid ${value} color, automatic color supports only a valid hex color`);
    }

    const hex = value.replace('#', '');
    const rgb = hex.length === 3 ? [...hex].map(channel => channel.repeat(2)).join('') : hex.slice(0, 6);
    const channels = [0, 2, 4].map(index => parseInt(rgb.slice(index, index + 2), 16));
    const style = this._elementRef.nativeElement.style;
    style.setProperty('--ngs-avatar-bg', '#' + hex);
    // Use a contrasting foreground even for dark, user-supplied backgrounds.
    const [r, g, b] = channels;
    const offset = (299 * r + 587 * g + 114 * b) / 1000 < 128 ? 150 : -150;
    const text = channels.map(channel => Math.max(0, Math.min(255, channel + offset)));
    style.setProperty('--ngs-avatar-color', 'rgb(' + text.join(' ') + ')');
  }

  private _seed(): string {
    const key = this.key();
    return String(key === 0 ? key : key || this.label() || this.alt());
  }

  isValidHex(color: unknown): color is string {
    return typeof color === 'string' && /^#?(?:[a-f\d]{3}|[a-f\d]{6}|[a-f\d]{8})$/i.test(color);
  }
}
