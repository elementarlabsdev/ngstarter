import {
  ChangeDetectionStrategy,
  Component,
  signal,
  computed,
  inject,
  ElementRef,
  TemplateRef,
  DOCUMENT,
} from '@angular/core';
import { Card, CardHeader, CardTitle, CardContent } from '@ngstarter-ui/components/card';
import { Button } from '@ngstarter-ui/components/button';
import { Icon } from '@ngstarter-ui/components/icon';
import { Avatar } from '@ngstarter-ui/components/avatar';
import { Input } from '@ngstarter-ui/components/input';
import { FormField, Label, IconPrefix, TextSuffix } from '@ngstarter-ui/components/form-field';
import { Select, Option } from '@ngstarter-ui/components/select';
import {
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogClose,
} from '@ngstarter-ui/components/dialog';
import { MenuItem } from '@ngstarter-ui/components/menu';
import { Tab, TabGroup } from '@ngstarter-ui/components/tabs';
import { Drawer } from '@ngstarter-ui/components/drawer';
import { SlideToggle } from '@ngstarter-ui/components/slide-toggle';
import { Tooltip } from '@ngstarter-ui/components/tooltip';
import { Kbd } from '@ngstarter-ui/components/kbd';
import { NgTemplateOutlet } from '@angular/common';
import { CdkCopyToClipboard } from '@angular/cdk/clipboard';
import { Dialog } from '@ngstarter-ui/components/dialog';
import { bindNgsOverlayTheme } from '@ngstarter-ui/components/core';
@Component({
  selector: 'app-aero-overlays',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    Card,
    CardHeader,
    CardTitle,
    CardContent,
    Button,
    Icon,
    Avatar,
    Input,
    FormField,
    Label,
    IconPrefix,
    TextSuffix,
    Select,
    Option,
    DialogTitle,
    DialogContent,
    DialogActions,
    DialogClose,
    MenuItem,
    Tab,
    TabGroup,
    Drawer,
    SlideToggle,
    Tooltip,
    Kbd,
    NgTemplateOutlet,
    CdkCopyToClipboard,
  ],
  templateUrl: './aero-overlays.html',
  styleUrl: './aero-overlays.scss',
})
export class AeroOverlays {
  readonly previewName = signal(true);
  readonly search = signal('');
  readonly title = signal('Brand refresh');
  readonly visibility = signal('Workspace');
  readonly current = signal('Brand refresh');
  readonly owners = ['Olivia Chen', 'Ethan Reed', 'Clara Wells'];
  readonly owner = signal('Clara Wells');
  readonly ownerPhoto = computed(() => {
    const photo = ['figma', 'linear', 'vercel'][this.owners.indexOf(this.owner())];
    return 'assets/avatars/cobalt-' + photo + '.jpg';
  });
  readonly commands = [
    ['New project', 'aero:plus', 'N'],
    ['Invite people', 'aero:user-plus', 'I'],
    ['Copy link', 'aero:link', 'C'],
    ['Open settings', 'aero:settings', ','],
  ];
  readonly account = [
    ['My account', 'aero:user-round'],
    ['Settings', 'aero:settings'],
    ['Appearance', 'aero:sun'],
    ['Get help', 'aero:circle-help'],
    ['Sign out', 'aero:log-out'],
  ];
  readonly tour = [
    ['New project', 'Give your project a name.'],
    ['Invite your team', 'Share a project to get started.'],
    ['Set permissions', 'Choose who can make edits.'],
    ['All set', 'Start adding tasks.'],
  ];
  readonly active = signal('Appearance');
  readonly step = signal(1);
  readonly star = signal(false);
  readonly updates = signal(true);
  readonly saved = signal(false);
  readonly copied = signal(false);
  readonly link = inject(DOCUMENT).URL;
  readonly encoded = encodeURIComponent(this.link);
  private readonly dialog = inject(Dialog);
  private readonly source = inject(ElementRef<HTMLElement>);
  reset() {
    this.title.set(this.current() || 'Brand refresh');
    this.visibility.set('Workspace');
  }
  open(template: TemplateRef<unknown>, remove = false) {
    const ref = this.dialog.open<unknown, unknown, string | boolean>(template, {
      width: '536px',
      maxWidth: '94vw',
      showCloseButton: true,
      panelClass: 'aero-project-panel',
    });
    const source: HTMLElement = this.source.nativeElement;
    const panel = source.ownerDocument.querySelector<HTMLElement>('.aero-project-panel');
    const dispose = panel && bindNgsOverlayTheme(source, panel);
    ref.afterClosed().subscribe((result) => {
      dispose?.();
      if (result) this.current.set(remove ? '' : String(result));
    });
  }
}
