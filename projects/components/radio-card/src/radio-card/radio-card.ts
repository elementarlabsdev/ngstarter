import { booleanAttribute, Component, computed, ElementRef, inject, input, OnInit, signal, ChangeDetectionStrategy } from '@angular/core';
import {
  RadioCardGroup
} from '../radio-card-group/radio-card-group';
import { RadioButton } from '@ngstarter-ui/components/radio';

@Component({
  selector: 'ngs-radio-card',
  exportAs: 'ngsRadioCard',
  imports: [
    RadioButton
  ],
  templateUrl: './radio-card.html',
  styleUrl: './radio-card.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  host: {
    'class': 'ngs-radio-card',
    '[class.is-selected]': 'isSelected()',
    '[class.is-disabled]': 'isDisabled()',
    '(click)': 'selectCard()',
    'role': 'radio',
    '[attr.aria-checked]': 'isSelected()',
    '[attr.aria-disabled]': 'isDisabled() || null',
    '[class.is-readonly]': 'parentGroup.readonly()',
    '[attr.tabindex]': 'parentGroup.tabStop() === this ? 0 : -1',
    '(keydown)': 'onKeydown($event)',
  },
})
export class RadioCard implements OnInit {
  value = input.required<any>();
  readonly disabled = input(false, { transform: booleanAttribute });
  protected parentGroup = inject(RadioCardGroup);
  readonly isDisabled = computed(() => this.disabled() || this.parentGroup.disabled());
  readonly isSelected = computed(() => this.parentGroup.value() === this.value());

  // A card can be queried before Angular binds its required value inside an @for.
  private readonly initialized = signal(false);
  readonly ready = this.initialized.asReadonly();

  ngOnInit(): void {
    this.initialized.set(true);
  }

  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);

  focus(): void {
    this.element.nativeElement.focus();
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.target !== this.element.nativeElement || event.altKey || event.ctrlKey || event.metaKey) return;
    const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', ' ', 'Enter'];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    if (this.isDisabled()) return;
    if (event.key === ' ' || event.key === 'Enter') {
      this.selectCard();
      return;
    }

    const cards = this.parentGroup.enabledCards();
    let step = event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 1;
    if ((event.key === 'ArrowLeft' || event.key === 'ArrowRight') &&
        getComputedStyle(this.element.nativeElement).direction === 'rtl') step *= -1;
    const index = (cards.indexOf(this) + step + cards.length) % cards.length;
    const next = event.key === 'Home' ? cards[0] : event.key === 'End' ? cards.at(-1) : cards[index];
    next?.selectCard();
    next?.focus();
  }

  selectCard(): void {
    if (!this.isDisabled()) this.parentGroup.selectValue(this.value());
  }
}
