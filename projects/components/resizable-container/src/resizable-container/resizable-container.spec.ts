import { TestBed } from '@angular/core/testing';
import { ResizableContainer } from './resizable-container';

describe('ResizableContainer', () => {
  function setup() {
    const fixture = TestBed.createComponent(ResizableContainer);
    fixture.componentRef.setInput('minWidth', 160);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const parent = document.createElement('div');
    host.before(parent);
    const wrapper = document.createElement('span');
    wrapper.style.display = 'inline';
    parent.appendChild(wrapper);
    wrapper.appendChild(host);
    parent.style.paddingInline = '12px';
    Object.defineProperty(parent, 'clientWidth', { value: 424 });
    const button = host.querySelector('button')!;
    const press = (key: string) => button.dispatchEvent(new KeyboardEvent('keydown', { key }));
    return { host, press, parent };
  }

  it('respects the configured minimum and the available content width', () => {
    const { host, press, parent } = setup();
    press('Home');
    expect(host.style.width).toBe('160px');
    press('End');
    expect(host.style.width).toBe('400px');
    parent.remove();
  });

  it('reverses the resize direction in RTL', () => {
    const { host, press, parent } = setup();
    host.getBoundingClientRect = () => new DOMRect(0, 0, 240, 100);
    press('ArrowLeft');
    expect(host.style.width).toBe('232px');
    host.style.direction = 'rtl';
    press('ArrowLeft');
    expect(host.style.width).toBe('248px');
    parent.remove();
  });
});
