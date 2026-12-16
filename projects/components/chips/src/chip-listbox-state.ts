import { InjectionToken, Signal } from '@angular/core';

export const CHIP_LISTBOX_STATE = new InjectionToken<{
  readonly disabled: Signal<boolean>;
  readonly readonly: Signal<boolean>;
}>('ChipListboxState');
