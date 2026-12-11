import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Card } from '@ngstarter-ui/components/card';
import {
  EmptyState,
  EmptyStateContent,
  EmptyStateIcon,
  EmptyStateImage,
  EmptyStateTitle,
} from '@ngstarter-ui/components/empty-state';
import { Icon } from '@ngstarter-ui/components/icon';

@Component({
  selector: 'app-empty-state-in-containers-example',
  imports: [
    NgTemplateOutlet,
    Card,
    EmptyState,
    EmptyStateContent,
    EmptyStateIcon,
    EmptyStateImage,
    EmptyStateTitle,
    Icon,
  ],
  templateUrl: './empty-state-in-containers-example.html',
  styleUrl: './empty-state-in-containers-example.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptyStateInContainersExample {}
