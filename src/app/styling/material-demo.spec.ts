import { TestBed } from '@angular/core/testing';
import { HarnessLoader } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatInputHarness } from '@angular/material/input/testing';
import { MatFormFieldHarness } from '@angular/material/form-field/testing';
import { MatSnackBarHarness } from '@angular/material/snack-bar/testing';
import { MatDialogHarness } from '@angular/material/dialog/testing';
import MaterialDemo from './material-demo';

// Lesson 80: test Material components with component harnesses
describe('MaterialDemo (harnesses)', () => {
  let loader: HarnessLoader;   // inside the page
  let root: HarnessLoader;     // the whole document: snackbars and dialogs live in an overlay outside the page
  let page: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      // without this, a closing dialog waits for its exit animation (~90 ms in jsdom) and the harness doesn't wait for it
      providers: [{ provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } }],
    });
    const fixture = TestBed.createComponent(MaterialDemo);
    loader = TestbedHarnessEnvironment.loader(fixture);
    root = TestbedHarnessEnvironment.documentRootLoader(fixture);
    page = fixture.nativeElement;
  });

  it('shows "required" when you subscribe with an empty email', async () => {
    await (await loader.getHarness(MatButtonHarness.with({ text: 'Subscribe' }))).click();
    const field = await loader.getHarness(MatFormFieldHarness);
    expect(await field.getTextErrors()).toEqual(['Email is required']);
  });

  it('shows an error for a bad email', async () => {
    await (await loader.getHarness(MatInputHarness)).setValue('riya@');
    await (await loader.getHarness(MatButtonHarness.with({ text: 'Subscribe' }))).click();
    const field = await loader.getHarness(MatFormFieldHarness);
    expect(await field.getTextErrors()).toEqual(["That doesn't look like an email"]);
  });

  it('subscribes, shows a snackbar, then unsubscribes in a dialog', async () => {
    await (await loader.getHarness(MatInputHarness)).setValue('riya@shop.in');
    await (await loader.getHarness(MatButtonHarness.with({ text: 'Subscribe' }))).click();
    expect(await (await root.getHarness(MatSnackBarHarness)).getMessage()).toBe('Subscribed: riya@shop.in');
    expect(page.querySelector('#status')?.textContent).toBe('Subscribed');

    await (await loader.getHarness(MatButtonHarness.with({ text: 'Unsubscribe' }))).click();
    const dialog = await root.getHarness(MatDialogHarness);
    expect(await dialog.getTitleText()).toBe('Unsubscribe?');
    await (await dialog.getHarness(MatButtonHarness.with({ text: 'Unsubscribe' }))).click();
    expect(page.querySelector('#status')?.textContent).toBe('Not subscribed');
  });
});
