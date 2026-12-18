import { Component, signal, ChangeDetectionStrategy } from '@angular/core';
import {
  CookiePopupAcceptAllButtonDirective,
  CookiePopupAcceptNecessaryOnlyButtonDirective,
  CookiePopupAcceptType,
  CookiePopup,
  CookiePopupTitleDirective
} from '@ngstarter-ui/components/cookie-popup';
import { Button } from '@ngstarter-ui/components/button';

@Component({
  selector: 'app-basic-cookie-popup-example',
  imports: [
    CookiePopup,
    Button,
    CookiePopupTitleDirective,
    CookiePopupAcceptAllButtonDirective,
    CookiePopupAcceptNecessaryOnlyButtonDirective
  ],
  templateUrl: './basic-cookie-popup-example.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './basic-cookie-popup-example.scss'
})
export class BasicCookiePopupExample {
  visible = signal(true);

  acceptType = signal<CookiePopupAcceptType | null>(null);

  onCookieAccepted(acceptType: CookiePopupAcceptType) {
    this.visible.set(false);
    this.acceptType.set(acceptType);
  }
}
