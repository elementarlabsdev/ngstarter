import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { Incident } from '../incident/incident';
import { IncidentsStore } from '../incidents.store';
import { IncidentsContainer } from './incidents-container';

describe('Incident dismissal', () => {
  it('removes only the dismissed global item and hides the bar after the last one', () => {
    const fixture = TestBed.createComponent(IncidentsContainer);
    const store = TestBed.inject(IncidentsStore);
    const host: HTMLElement = fixture.nativeElement;
    store.show({
      title: 'Service status', description: 'Investigating',
      incidents: [{ id: 1, title: 'DNS' }, { id: 2, title: 'Storage' }],
    });
    fixture.detectChanges();
    const toggle = host.querySelector('ngs-incidents-bar button') as HTMLButtonElement;
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    toggle.click();
    fixture.detectChanges();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    for (const remaining of [1, 0]) {
      host.querySelector<HTMLButtonElement>('ngs-incident button.close')!.click();
      fixture.detectChanges();
      expect(store.incidents().length).toBe(remaining);
      expect(host.querySelectorAll('ngs-incident')).toHaveLength(remaining);
      if (remaining) expect(host.textContent).toContain('Storage');
    }
    expect(host.querySelector('ngs-incidents-bar')).toBeNull();
  });

  it('keeps local dismissal independent of application-wide incidents', () => {
    const fixture = TestBed.createComponent(Incident);
    const store = TestBed.inject(IncidentsStore);
    store.show({ title: 'Maintenance', description: '', incidents: [{ id: 1, title: 'API' }] });
    fixture.detectChanges();
    fixture.nativeElement.querySelector('button.close').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.classList.contains('dismissed')).toBe(true);
    expect(store.incidents()).toHaveLength(1);
  });
});
