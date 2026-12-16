import { Component, signal } from '@angular/core';

/**
 * Level 1: COMPONENT (UI) state. Nobody else needs to know whether this dialog is open,
 * and it should start closed again next time, so it lives and dies with the component.
 */
@Component({
  selector: 'app-customer-dialog',
  template: `
    <button type="button" class="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white" (click)="open()">Edit customer</button>
    @if (isOpen()) {
      <div class="fixed inset-0 grid place-items-center bg-slate-900/50" role="dialog" aria-modal="true" aria-label="Edit customer">
        <div class="w-96 rounded-2xl bg-white p-6 shadow-xl">
          <ng-content />
          <button type="button" class="mt-4 rounded-lg bg-slate-200 px-4 py-2 font-semibold" (click)="close()">Close</button>
        </div>
      </div>
    }
  `,
})
export class CustomerDialogComponent {
  readonly isOpen = signal(false);

  open() {
    this.isOpen.set(true);
  }

  close() {
    this.isOpen.set(false);
  }
}
