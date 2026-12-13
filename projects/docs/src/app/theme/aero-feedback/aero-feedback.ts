import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { Card, CardHeader, CardTitle, CardContent } from '@ngstarter-ui/components/card';
import { Button } from '@ngstarter-ui/components/button';
import { Icon } from '@ngstarter-ui/components/icon';
import { Avatar } from '@ngstarter-ui/components/avatar';
import {
  Alert,
  AlertIconDirective,
  AlertActionDirective,
  AlertCloseDirective,
} from '@ngstarter-ui/components/alert';
import { Announcement } from '@ngstarter-ui/components/announcement';
import {
  EmptyState,
  EmptyStateContent,
  EmptyStateTitle,
  EmptyStateIcon,
} from '@ngstarter-ui/components/empty-state';
import { ProgressSpinner } from '@ngstarter-ui/components/spinner';
import { Skeleton, SkeletonCircle } from '@ngstarter-ui/components/skeleton';
import { ProgressBar } from '@ngstarter-ui/components/progress-bar';
import {
  NotificationList,
  NotificationDefDirective,
  Notification,
  NotificationAvatarDirective,
  NotificationMessage,
  NotificationTime,
} from '@ngstarter-ui/components/notifications';
import { Chip } from '@ngstarter-ui/components/chips';

@Component({
  selector: 'app-aero-feedback',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    Card,
    CardHeader,
    CardTitle,
    CardContent,
    Button,
    Icon,
    Avatar,
    Alert,
    AlertIconDirective,
    AlertActionDirective,
    AlertCloseDirective,
    Announcement,
    EmptyState,
    EmptyStateContent,
    EmptyStateTitle,
    EmptyStateIcon,
    ProgressSpinner,
    Skeleton,
    SkeletonCircle,
    ProgressBar,
    NotificationList,
    NotificationDefDirective,
    Notification,
    NotificationAvatarDirective,
    NotificationMessage,
    NotificationTime,
    Chip,
  ],
  templateUrl: './aero-feedback.html',
  styleUrl: './aero-feedback.scss',
})
export class AeroFeedback {
  readonly notices = [
    { tone: 'informative', icon: 'aero:info', text: 'New version available' },
    { tone: 'positive', icon: 'aero:circle-check', text: 'Changes saved' },
    { tone: 'notice', icon: 'aero:triangle-alert', text: 'Your storage is almost full' },
    { tone: 'negative', icon: 'aero:circle-alert', text: 'Payment failed. Update your card.' },
  ] as const;
  readonly consent = signal('Allow all');
  readonly archived = signal(true);
  readonly empty = signal(true);
  readonly notifications = ['Olivia Chen', 'Ethan Reed', 'Clara Wells'].map((name, i) => ({
    type: 'activity',
    actor: {
      id: i,
      name,
      avatarUrl: 'assets/avatars/cobalt-' + ['figma', 'linear', 'vercel'][i] + '.jpg',
    },
    createdAt: ['2m', '15m', '1h'][i],
    name,
    avatar: 'assets/avatars/cobalt-' + ['figma', 'linear', 'vercel'][i] + '.jpg',
    message: ['shared a folder', 'mentioned you', 'left a comment'][i],
    time: ['2m', '15m', '1h'][i],
  }));
}
