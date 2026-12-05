import { Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatIcon } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-confirm-dialog',
  imports: [MatDialogModule, MatButton],
  template: `
    <h2 mat-dialog-title>Unsubscribe?</h2>
    <mat-dialog-content>{{ email }} will stop getting our deals.</mat-dialog-content>
    <mat-dialog-actions align="end">
      <button matButton mat-dialog-close>Keep it</button>
      <button matButton="filled" [mat-dialog-close]="true">Unsubscribe</button>
    </mat-dialog-actions>
  `,
})
export class ConfirmDialog {
  protected readonly email = inject<string>(MAT_DIALOG_DATA);
}

@Component({
  selector: 'app-material-demo',
  imports: [ReactiveFormsModule, MatButton, MatIconButton, MatFormFieldModule, MatInput, MatIcon],
  template: `
    <h1 class="mb-4 text-2xl font-bold">Newsletter</h1>
    <mat-form-field appearance="outline" class="w-80">
      <mat-label>Email</mat-label>
      <input matInput id="email" type="email" [formControl]="email" />
      <mat-icon matSuffix>mail</mat-icon>
      @if (email.hasError('required')) { <mat-error>Email is required</mat-error> }
      @if (email.hasError('email')) { <mat-error>That doesn't look like an email</mat-error> }
    </mat-form-field>
    <div class="flex items-center gap-3">
      <button id="subscribe" matButton="filled" (click)="subscribe()">Subscribe</button>
      <button id="unsubscribe" matButton="outlined" [disabled]="!subscribed()" (click)="unsubscribe()">Unsubscribe</button>
      <button id="like" matIconButton aria-label="Like" (click)="likes.set(likes() + 1)"><mat-icon>favorite</mat-icon></button>
      <span id="likes">{{ likes() }}</span>
    </div>
    <p id="status" class="mt-4">{{ subscribed() ? 'Subscribed' : 'Not subscribed' }}</p>
  `,
})
export default class MaterialDemo {
  private readonly snackBar = inject(MatSnackBar);
  private readonly dialog = inject(MatDialog);
  protected readonly email = new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] });
  protected readonly subscribed = signal(false);
  protected readonly likes = signal(0);

  subscribe() {
    if (this.email.invalid) {
      this.email.markAsTouched();
      return;
    }
    this.subscribed.set(true);
    this.snackBar.open(`Subscribed: ${this.email.value}`, 'OK', { duration: 3000 });
  }

  async unsubscribe() {
    const ref = this.dialog.open(ConfirmDialog, { data: this.email.value });
    const yes = await firstValueFrom(ref.afterClosed());
    if (yes) this.subscribed.set(false);
  }
}
