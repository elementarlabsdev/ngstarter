import { Button } from '@ngstarter-ui/components/button';
import { FormField, IconButtonSuffix, IconPrefix } from '@ngstarter-ui/components/form-field';
import { Input } from '@ngstarter-ui/components/input';
import { booleanAttribute, model, Component, computed, inject, input, linkedSignal, LOCALE_ID, output, resource, signal, ChangeDetectionStrategy } from '@angular/core';
import { EMOJI_PICKER_TRIGGER_FOR } from '../types';
import { Icon } from '@ngstarter-ui/components/icon';
import { Skeleton } from '@ngstarter-ui/components/skeleton';

interface EmojiItem {
  emoji: string;
  label: string;
  tags?: string[];
  group?: number;
}

interface EmojiGroup {
  name: string;
  emoji: EmojiItem[];
}

const loadedEmoji = new Map<string, EmojiGroup[]>();
const loadGroups = (language: string) => {
  const imports = {
    en: () => import('emojibase-data/en/messages.json'),
    bn: () => import('emojibase-data/bn/messages.json'),
    da: () => import('emojibase-data/da/messages.json'),
    de: () => import('emojibase-data/de/messages.json'),
    es: () => import('emojibase-data/es/messages.json'),
    et: () => import('emojibase-data/et/messages.json'),
    fi: () => import('emojibase-data/fi/messages.json'),
    fr: () => import('emojibase-data/fr/messages.json'),
    hi: () => import('emojibase-data/hi/messages.json'),
    hu: () => import('emojibase-data/hu/messages.json'),
    it: () => import('emojibase-data/it/messages.json'),
    ja: () => import('emojibase-data/ja/messages.json'),
    ko: () => import('emojibase-data/ko/messages.json'),
    lt: () => import('emojibase-data/lt/messages.json'),
    ms: () => import('emojibase-data/ms/messages.json'),
    nb: () => import('emojibase-data/nb/messages.json'),
    nl: () => import('emojibase-data/nl/messages.json'),
    pl: () => import('emojibase-data/pl/messages.json'),
    pt: () => import('emojibase-data/pt/messages.json'),
    ru: () => import('emojibase-data/ru/messages.json'),
    sv: () => import('emojibase-data/sv/messages.json'),
    th: () => import('emojibase-data/th/messages.json'),
    uk: () => import('emojibase-data/uk/messages.json'),
    vi: () => import('emojibase-data/vi/messages.json'),
    zh: () => import('emojibase-data/zh/messages.json'),
  };

  const key = Object.hasOwn(imports, language) ? language as keyof typeof imports : 'en';
  return imports[key]();
}

const loadData = (language: string) => {
  const imports = {
    en: () => import('emojibase-data/en/data.json').then(m => m.default),
    bn: () => import('emojibase-data/bn/data.json').then(m => m.default),
    da: () => import('emojibase-data/da/data.json').then(m => m.default),
    de: () => import('emojibase-data/de/data.json').then(m => m.default),
    es: () => import('emojibase-data/es/data.json').then(m => m.default),
    et: () => import('emojibase-data/et/data.json').then(m => m.default),
    fi: () => import('emojibase-data/fi/data.json').then(m => m.default),
    fr: () => import('emojibase-data/fr/data.json').then(m => m.default),
    hi: () => import('emojibase-data/hi/data.json').then(m => m.default),
    hu: () => import('emojibase-data/hu/data.json').then(m => m.default),
    it: () => import('emojibase-data/it/data.json').then(m => m.default),
    ja: () => import('emojibase-data/ja/data.json').then(m => m.default),
    ko: () => import('emojibase-data/ko/data.json').then(m => m.default),
    lt: () => import('emojibase-data/lt/data.json').then(m => m.default),
    ms: () => import('emojibase-data/ms/data.json').then(m => m.default),
    nb: () => import('emojibase-data/nb/data.json').then(m => m.default),
    nl: () => import('emojibase-data/nl/data.json').then(m => m.default),
    pl: () => import('emojibase-data/pl/data.json').then(m => m.default),
    pt: () => import('emojibase-data/pt/data.json').then(m => m.default),
    ru: () => import('emojibase-data/ru/data.json').then(m => m.default),
    sv: () => import('emojibase-data/sv/data.json').then(m => m.default),
    th: () => import('emojibase-data/th/data.json').then(m => m.default),
    uk: () => import('emojibase-data/uk/data.json').then(m => m.default),
    vi: () => import('emojibase-data/vi/data.json').then(m => m.default),
    zh: () => import('emojibase-data/zh/data.json').then(m => m.default),
  };

  const key = Object.hasOwn(imports, language) ? language as keyof typeof imports : 'en';
  return imports[key]();
}

@Component({
  selector: 'ngs-emoji-picker',
  exportAs: 'ngsEmojiPicker',
  templateUrl: './emoji-picker.html',
  styleUrl: './emoji-picker.scss',
  imports: [
    Button, FormField, IconButtonSuffix, IconPrefix, Input,
    Skeleton,
    Icon
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  host: {
    'class': 'ngs-emoji-picker',
  }
})
export class EmojiPicker {
  private _trigger = inject<any>(EMOJI_PICKER_TRIGGER_FOR, { optional: true });
  private _localeId = inject(LOCALE_ID);

  language = input('');
  selectEmojiLabel = input('Select an emoji...');

  readonly emojiSelected = output<string>();

  protected readonly dictionary = resource({
    params: () => (this.language() || this._localeId).split('-')[0].toLowerCase(),
    loader: async ({ params: language }) => {
      const cached = loadedEmoji.get(language);
      if (cached) return cached;

      const [messages, data] = await Promise.all([loadGroups(language), loadData(language)]);
      const groups: EmojiGroup[] = [];
      const byIndex = new Map<number, EmojiItem[]>();
      messages.default.groups.forEach((group, index) => {
        if (group.key === 'component') return;
        const emoji: EmojiItem[] = [];
        groups.push({ name: group.message, emoji });
        byIndex.set(index, emoji);
      });
      for (const item of data) {
        if (item.group !== undefined && item.emoji !== '🫩') byIndex.get(item.group)?.push(item);
      }
      loadedEmoji.set(language, groups);
      return groups;
    },
  });
  readonly search = model('');
  readonly withSearch = input(false, { transform: booleanAttribute });
  /** Optional frequently used shortcuts. Searching still covers the full emoji set. */
  readonly shortcuts = input<readonly {
    emoji: string;
    label: string;
    icon: string;
    tone?: 'info' | 'review' | 'warning' | 'success' | 'danger';
  }[]>([]);
  readonly selectedEmoji = input('');
  protected readonly filteredGroups = computed(() => {
    const query = this.search().trim().toLowerCase();
    const groups = this.dictionary.hasValue() ? this.dictionary.value() : [];
    if (!query) return groups;
    return groups.map(group => ({
      ...group,
      emoji: group.emoji.filter(item =>
        [item.label, item.emoji, ...(item.tags ?? [])].some(text => text?.toLowerCase().includes(query))),
    })).filter(group => group.emoji.length);
  });
  protected readonly _hoveredEmoji = linkedSignal({
    source: () => this.filteredGroups(),
    computation: (): EmojiItem | null => null,
  });
  protected _skeletonEmoji = signal(Array(42).fill(1).map((x, y) => x + y));

  select(emoji: { emoji: string }) {
    this.emojiSelected.emit(emoji.emoji);

    if (this._trigger) {
      this._trigger.api.close();
    }
  }

  hoverEmoji(emoji: EmojiItem) {
    this._hoveredEmoji.set(emoji);
  }

  onMouseLeave() {
    this._hoveredEmoji.set(null);
  }
}
