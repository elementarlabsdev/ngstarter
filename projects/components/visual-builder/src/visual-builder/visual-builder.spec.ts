import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VisualBuilder } from './visual-builder';

describe('VisualBuilder', () => {
  let component: VisualBuilder;
  let fixture: ComponentFixture<VisualBuilder>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VisualBuilder]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VisualBuilder);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('keeps the header available when locking tools and the canvas', () => {
    const host: HTMLElement = fixture.nativeElement;
    fixture.componentRef.setInput('readonly', true);
    fixture.componentRef.setInput('emptyText', 'Drop a block here');
    fixture.detectChanges();
    expect(host.querySelector('.placeholder')?.textContent).toBe('Drop a block here');
    expect(host.querySelectorAll('[inert]')).toHaveLength(2);
    expect(host.querySelector('.header')?.hasAttribute('inert')).toBe(false);
    fixture.componentRef.setInput('readonly', false);
    fixture.componentRef.setInput('preview', true);
    fixture.detectChanges();
    expect(host.querySelector('[inert]')).toBeNull();
    expect(host.classList.contains('is-preview')).toBe(true);
  });

  it('clears the error message and invalid styling together', () => {
    const host: HTMLElement = fixture.nativeElement;
    fixture.componentRef.setInput('errorText', 'Missing title');
    fixture.detectChanges();
    expect(host.classList.contains('is-invalid')).toBe(true);
    expect(host.querySelector('[role="alert"]')?.textContent).toBe('Missing title');
    fixture.componentRef.setInput('errorText', '');
    fixture.detectChanges();
    expect(host.querySelector('[role="alert"]')).toBeNull();
    expect(host.classList.contains('is-invalid')).toBe(false);
  });
});
