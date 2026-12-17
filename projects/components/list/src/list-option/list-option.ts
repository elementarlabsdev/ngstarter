import {
  Component,
  computed,
  ElementRef,
  input,
  ChangeDetectionStrategy,
  inject,
  output,
  contentChildren,
  linkedSignal
} from '@angular/core';
import { ListItem } from '../list-item/list-item';
import { SelectionList } from '../selection-list/selection-list';
import { ListItemAvatar } from '../list-item-avatar';
import { ListItemIcon } from '../list-item-icon';
import { ListItemMeta } from '../list-item-meta';
import { Checkbox } from '@ngstarter-ui/components/checkbox';
import { RadioButton } from '@ngstarter-ui/components/radio';

@Component({
  selector: 'ngs-list-option',
  exportAs: 'ngsListOption',
  imports: [
    Checkbox,
    RadioButton
  ],
  templateUrl: './list-option.html',
  styleUrls: [
    '../list-item/list-item.scss',
    './list-option.scss'
  ],
  host: {
    'class': 'ngs-list-option ngs-list-item',
    '[class.ngs-list-item-disabled]': 'disabled()',
    '[class.ngs-list-option-selected]': 'selected()',
    '[attr.aria-selected]': 'selected()',
    '[attr.aria-disabled]': '_disabled()',
    'role': 'option',
    '[class.ngs-list-item-with-avatar]': '_avatars().length > 0',
    '[class.ngs-list-item-with-icon]': '_icons().length > 0',
    '[class.ngs-list-item-with-meta]': '_meta().length > 0',
    '[attr.tabindex]': '_selectionList.tabStop() === this ? 0 : -1',
    '(focus)': '_selectionList._focused.set(this)',
    '(keydown)': '_onKeydown($event)',
    '(click)': '_toggle()',
  },
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListOption extends ListItem {
  protected _selectionList = inject(SelectionList);

  override readonly _avatars = contentChildren(ListItemAvatar, { descendants: true });

  override readonly _icons = contentChildren(ListItemIcon, { descendants: true });

  override readonly _meta = contentChildren(ListItemMeta, { descendants: true });

  selectedInput = input(false, {alias: 'selected'});
  selected = linkedSignal(this.selectedInput);

  value = input<any>();

  readonly selectedChange = output<boolean>();

  readonly _disabled = computed(() => this.disabled() || this._selectionList.disabled());
  private readonly _element = inject<ElementRef<HTMLElement>>(ElementRef);

  focus() {
    this._element.nativeElement.focus();
  }

  _onKeydown(event: KeyboardEvent) {
    if (this._disabled() || event.altKey || event.ctrlKey || event.metaKey) return;
    const enabled = this._selectionList.options().filter(option => !option.disabled());
    const index = enabled.indexOf(this);
    switch (event.key) {
      case 'ArrowDown': enabled[index + 1]?.focus(); break;
      case 'ArrowUp': enabled[index - 1]?.focus(); break;
      case 'Home': enabled[0]?.focus(); break;
      case 'End': enabled.at(-1)?.focus(); break;
      case ' ':
      case 'Enter':
        if (!event.repeat) this._toggle();
        break;
      default: return;
    }
    event.preventDefault();
  }

  _toggle() {
    if (this._disabled()) {
      return;
    }

    if (this._selectionList.multiple()) {
      this.selected.set(!this.selected());
      if (this.selected()) {
        this._selectionList.selectedOptions.select(this);
      } else {
        this._selectionList.selectedOptions.deselect(this);
      }
    } else {
      this.selected.set(true);
      this._selectionList.selectedOptions.select(this);
    }
    this.selectedChange.emit(this.selected());
    this._selectionList.selectionChange.emit({
      option: this,
      selected: this.selected()
    });
  }
}
