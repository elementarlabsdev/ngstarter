import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LAYOUT_CONTENT } from '@ngstarter-ui/components/layout';
import { ScrollSpyOn } from '../scroll-spy-on/scroll-spy-on';
import { ScrollSpyNav } from './scroll-spy-nav';

@Component({
  imports: [ScrollSpyNav, ScrollSpyOn],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav ngs-scroll-spy-nav>
      <a ngs-scroll-spy-on targetId="sample.a">First</a>
      <a ngs-scroll-spy-on targetId="sample.b">Last</a>
    </nav>
    <div class="viewport">
      <div class="section"></div>
      <div class="section" id="sample.a">First</div>
      <div id="sample.b">Last</div>
    </div>
  `,
  styles: '.viewport { height: 120px; overflow: auto; } .section { height: 200px; }',
})
class ScrollSpyExample {}

describe('ScrollSpyNav', () => {
  it('keeps the previous heading active between headings and resets above the first', async () => {
    let viewport: HTMLElement;
    TestBed.configureTestingModule({
      imports: [ScrollSpyExample],
      providers: [{ provide: LAYOUT_CONTENT, useValue: { scrollContainer: () => viewport } }],
    });
    const fixture = TestBed.createComponent(ScrollSpyExample);
    const host: HTMLElement = fixture.nativeElement;
    viewport = host.querySelector<HTMLElement>('.viewport')!;
    fixture.autoDetectChanges();
    const current = () => host.querySelector('a[aria-current="location"]')?.textContent;
    expect(current()).toBeUndefined();

    viewport.scrollTop = 250;
    await expect.poll(current).toBe('First');
    viewport.scrollTop = viewport.scrollHeight;
    await expect.poll(current).toBe('Last');
    viewport.scrollTop = 0;
    await expect.poll(current).toBeUndefined();

    host.querySelector('a')!.click();
    await expect.poll(current).toBe('First');
    await expect.poll(() => viewport.scrollTop).toBe(190);
  });
});
