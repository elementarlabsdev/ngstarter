import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { Card, CardAside, CardHeader, CardTitle, CardContent } from '@ngstarter-ui/components/card';
import { Button } from '@ngstarter-ui/components/button';
import { Icon } from '@ngstarter-ui/components/icon';
import { Avatar, AvatarGroup } from '@ngstarter-ui/components/avatar';
import { Input } from '@ngstarter-ui/components/input';
import { FormField, IconPrefix } from '@ngstarter-ui/components/form-field';
import {
  EventsList,
  EventsSection,
  Event,
  EventDate,
  EventTitle,
  EventTime,
  EventActionsDirective,
} from '@ngstarter-ui/components/events';
import {
  Suggestions,
  SuggestionBlock,
  Suggestion,
  SuggestionIconDirective,
} from '@ngstarter-ui/components/suggestions';
import { ContentBuilderComponent } from '@ngstarter-ui/components/content-editor';
import { EmojiPicker } from '@ngstarter-ui/components/emoji-picker';
import { DigitRoller } from '@ngstarter-ui/components/digit-roller';
import { Chip } from '@ngstarter-ui/components/chips';
import { Expand } from '@ngstarter-ui/components/expand';
import { createNgsHeadlessEditorText } from '@ngstarter-ui/components/headless-editor';
import { ContentEditorDocument } from '@ngstarter-ui/components/content-editor';
@Component({
  selector: 'app-aero-content',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    Card,
    CardAside,
    CardHeader,
    CardTitle,
    CardContent,
    Button,
    Icon,
    Avatar,
    AvatarGroup,
    Input,
    FormField,
    IconPrefix,
    EventsList,
    EventsSection,
    Event,
    EventDate,
    EventTitle,
    EventTime,
    EventActionsDirective,
    Suggestions,
    SuggestionBlock,
    Suggestion,
    SuggestionIconDirective,
    ContentBuilderComponent,
    EmojiPicker,
    DigitRoller,
    Chip,
    Expand,
  ],
  templateUrl: './aero-content.html',
  styleUrl: './aero-content.scss',
})
export class AeroContent {
  readonly emojiSearch = signal('');
  readonly search = signal('');
  readonly emoji = signal('');
  readonly reactions = [
    { emoji: '🙂', icon: 'aero:smile', label: 'Smile', tone: 'warning' },
    { emoji: '😂', icon: 'aero:laugh', label: 'Laugh', tone: 'review' },
    { emoji: '😄', icon: 'aero:smile-plus', label: 'Smile plus', tone: 'danger' },
    { emoji: '❤️', icon: 'aero:heart', label: 'Heart', tone: 'success' },
    { emoji: '👍', icon: 'aero:thumbs-up', label: 'Thumbs up', tone: 'info' },
    { emoji: '🎉', icon: 'aero:party-popper', label: 'Party popper', tone: 'review' },
    { emoji: '⭐', icon: 'aero:star', label: 'Star', tone: 'warning' },
    { emoji: '✨', icon: 'aero:sparkles', label: 'Sparkles', tone: 'review' },
    { emoji: '☕', icon: 'aero:coffee', label: 'Coffee', tone: 'danger' },
    { emoji: '🎁', icon: 'aero:gift', label: 'Gift', tone: 'success' },
    { emoji: '🚀', icon: 'aero:rocket', label: 'Rocket', tone: 'info' },
    { emoji: '🔥', icon: 'aero:flame', label: 'Flame', tone: 'review' },
    { emoji: '🌈', icon: 'aero:rainbow', label: 'Rainbow', tone: 'warning' },
    { emoji: '🏆', icon: 'aero:trophy', label: 'Trophy', tone: 'review' },
    { emoji: '☀️', icon: 'aero:sun', label: 'Sun', tone: 'danger' },
    { emoji: '☁️', icon: 'aero:cloud', label: 'Cloud', tone: 'success' },
    { emoji: '⚡', icon: 'aero:zap', label: 'Zap', tone: 'info' },
    { emoji: '🔔', icon: 'aero:bell', label: 'Bell', tone: 'review' },
  ] as const;
  readonly total = signal(24980);
  readonly photos = ['figma', 'linear', 'vercel', 'notion'].map(
    (photo) => 'assets/avatars/cobalt-' + photo + '.jpg',
  );
  readonly teams = [
    { label: 'Design', tone: 'info', total: 24980 },
    { label: 'Product', tone: 'review', total: 38470 },
    { label: 'Sales', tone: 'warning', total: 17829 },
    { label: 'Support', tone: 'success', total: 11204 },
  ] as const;
  readonly recent = [
    ['Brand assets', 'aero:folder'],
    ['Session notes', 'aero:file-text'],
    ['Design brief', 'aero:file'],
    ['Team schedule', 'aero:calendar'],
    ['All files', 'aero:files'],
  ];
  readonly editing = signal(false);
  readonly eventName = signal('');
  readonly additions = signal<
    { day: string; weekday: string; name: string; time: string; tone: 'info' }[]
  >([]);

  addEvent() {
    const name = this.eventName().trim();
    if (!name) return;
    const date = new Date(2026, 11, 17 + this.additions().length);
    this.additions.update((events) => [
      ...events,
      {
        day: String(date.getDate()),
        weekday: date.toLocaleDateString('en-US', { weekday: 'short' }),
        name,
        time: '09:30 – 10:00',
        tone: 'info',
      },
    ]);
    this.eventName.set('');
    this.editing.set(false);
  }

  readonly events = [
    { day: '14', weekday: 'Mon', name: 'Design review', time: '09:30 – 10:00', tone: 'info' },
    { day: '15', weekday: 'Tue', name: 'Weekly planning', time: '11:00 – 12:00', tone: 'review' },
    { day: '16', weekday: 'Wed', name: 'Customer call', time: '15:00 – 15:45', tone: 'success' },
  ] as const;
  readonly schedule = computed(() => [...this.events, ...this.additions()]);
  readonly document = signal<ContentEditorDocument>({
    version: 1,
    blocks: [
      {
        id: 'intro',
        type: 'heading',
        content: [createNgsHeadlessEditorText('Launch overview')],
        attrs: { settings: { level: 2 } },
      },
      {
        id: 'goals',
        type: 'paragraph',
        content: [createNgsHeadlessEditorText('Project goals and timing')],
      },
      {
        id: 'cover',
        type: 'image',
        content: { src: '/assets/image/image.jpg', alt: 'Project cover' },
        attrs: { settings: {} },
      },
    ],
  });
}
