import { Component, ChangeDetectionStrategy } from '@angular/core';
import { v7 as uuid } from 'uuid';
import {
  SidebarBody,
  Sidebar, SidebarDivider,
  SidebarFooter,
  SidebarHeader,
  SidebarNav,
  SidebarNavGroup,
  SidebarNavGroupMenu,
  SidebarNavGroupToggle,
  SidebarNavGroupToggleIconDirective,
  SidebarHeading, SidebarNavItem,
  SidebarNavItemBadgeDirective,
  SidebarNavItemIconDirective
} from '@ngstarter-ui/components/sidebar';
import { Icon } from '@ngstarter-ui/components/icon';

@Component({
  selector: 'app-sidebar-with-custom-icons-example',
  imports: [
    Sidebar,
    SidebarHeader,
    SidebarNav,
    SidebarFooter,
    SidebarBody,
    SidebarNavItemBadgeDirective,
    SidebarNavItemIconDirective,
    Icon,
    SidebarNavGroup,
    SidebarNavGroupMenu,
    SidebarNavGroupToggle,
    SidebarNavGroupToggleIconDirective,
    SidebarHeading,
    SidebarNavItem,
    SidebarDivider
  ],
  templateUrl: './sidebar-with-custom-icons-example.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './sidebar-with-custom-icons-example.scss'
})
export class SidebarWithCustomIconsExample {
  navItems: any[] = [
    {
      key: 'projects',
      type: 'item',
      label: 'Projects',
      icon: 'lucide:folder',
      count: 12,
    },
    {
      key: 'people',
      type: 'item',
      label: 'People',
      icon: 'lucide:users',
      count: 8,
    },
    {
      key: 'files',
      type: 'item',
      label: 'Files',
      icon: 'lucide:image',
      count: 3,
    },
    {
      type: 'group',
      label: 'Nested Menu',
      icon: 'fluent:settings-24-regular',
      children: [
        {
          key: uuid(),
          type: 'item',
          label: 'Nested Item 1'
        },
        {
          key: uuid(),
          type: 'item',
          label: 'Nested Item 2'
        }
      ]
    },
  ];
}
