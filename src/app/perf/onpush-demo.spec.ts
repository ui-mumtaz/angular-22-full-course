import { TestBed } from '@angular/core/testing';
import OnPushDemo from './onpush-demo';

const values = (el: HTMLElement) => Array.from(el.querySelectorAll('.v')).map((e) => e.textContent).join('|');

describe('OnPush by default (Lesson 67)', () => {
  it('only the signal updates until an event marks the components', () => {
    const f = TestBed.createComponent(OnPushDemo);
    f.detectChanges();
    const d = f.componentInstance;
    d.plain().n = 5; d.eager().n = 5; d.sig().n.set(5); d.label = 'b';
    f.detectChanges();
    expect(values(f.nativeElement)).toBe('0|0|5|a');

    (f.nativeElement.querySelector('app-plain-counter button') as HTMLButtonElement).click();
    f.detectChanges();
    expect(values(f.nativeElement)).toBe('6|5|5|b');
  });
});
