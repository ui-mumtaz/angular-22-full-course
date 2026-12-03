import { ChangeDetectionStrategy, Component, input, signal, viewChild } from '@angular/core';

/** Lesson 67: in Angular 22 every component is OnPush by default (no changeDetection line needed). */
@Component({
  selector: 'app-plain-counter',
  template: `<span class="v">{{ n }}</span> <button class="rounded border px-2" (click)="n = n + 1">+</button>`,
})
export class PlainCounter { n = 0; }                       // a plain field: only shown when the component gets checked

@Component({
  selector: 'app-eager-counter',
  template: `<span class="v">{{ n }}</span>`,
  changeDetection: ChangeDetectionStrategy.Eager,           // the old "check always" (Default is deprecated)
})
export class EagerCounter { n = 0; }

@Component({ selector: 'app-signal-counter', template: `<span class="v">{{ n() }}</span>` })
export class SignalCounter { readonly n = signal(0); }     // a signal: always updates its component

@Component({ selector: 'app-label', template: `<span class="v">{{ label() }}</span>` })
export class Label { readonly label = input(''); }

@Component({
  selector: 'app-onpush-demo',
  imports: [PlainCounter, EagerCounter, SignalCounter, Label],
  template: `
    <h2 class="text-xl font-semibold">OnPush by default</h2>
    <div class="mt-4 grid grid-cols-4 gap-4 text-center text-3xl">
      <app-plain-counter /><app-eager-counter /><app-signal-counter /><app-label [label]="label" />
    </div>
    <button class="mt-4 rounded-lg border border-slate-300 px-3 py-1.5" (click)="later()">Change all four in 1 s</button>
  `,
})
export default class OnPushDemo {
  label = 'a';
  readonly plain = viewChild.required(PlainCounter);
  readonly eager = viewChild.required(EagerCounter);
  readonly sig = viewChild.required(SignalCounter);

  /** Changed from a timer: only the signal shows up until something marks the components for checking. */
  later(): void {
    setTimeout(() => {
      this.plain().n = 5;
      this.eager().n = 5;
      this.sig().n.set(5);
      this.label = 'b';
    }, 1000);
  }
}
