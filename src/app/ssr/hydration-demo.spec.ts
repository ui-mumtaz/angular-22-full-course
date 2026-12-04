import { BootstrapContext, bootstrapApplication, provideClientHydration } from '@angular/platform-browser';
import { renderApplication } from '@angular/platform-server';
import { provideServerRendering } from '@angular/ssr';
import { TestBed } from '@angular/core/testing';
import HydrationDemo from './hydration-demo';

describe('HydrationDemo (Lesson 73)', () => {
  it('in the browser, afterNextRender sets the browser-only text', async () => {
    const fixture = TestBed.createComponent(HydrationDemo);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('#width').textContent).toMatch(/^browser: \d+ px wide$/);
  });

  it('a real server render: the HTML says loading…, a valid <tbody>, and hydration notes (ngh)', async () => {
    const html = await renderApplication(
      (context: BootstrapContext) => bootstrapApplication(HydrationDemo, { providers: [provideServerRendering(), provideClientHydration()] }, context),
      { document: '<html><body><app-hydration-demo></app-hydration-demo></body></html>', url: '/' },
    );
    expect(html).toContain('loading…');                   // afterNextRender did not run on the server
    expect(html).toContain('<tbody>');
    expect(html).toMatch(/<app-hydration-demo[^>]*ngh=/);  // the server's notes for hydration
    expect(html).toContain('jsaction="click:;"');          // event replay marks the button
  });

  it('the table is valid HTML: the row sits inside <tbody>', async () => {
    const fixture = TestBed.createComponent(HydrationDemo);
    await fixture.whenStable();
    const row = fixture.nativeElement.querySelector('table tr') as HTMLElement;
    expect(row.parentElement?.tagName).toBe('TBODY');
    expect(fixture.nativeElement.querySelectorAll('tbody').length).toBe(1);   // the browser didn't add a second one
  });

  it('the counter works', async () => {
    const fixture = TestBed.createComponent(HydrationDemo);
    await fixture.whenStable();
    const button = fixture.nativeElement.querySelector('#count') as HTMLButtonElement;
    button.click(); button.click();
    await fixture.whenStable();
    expect(button.textContent?.trim()).toBe('clicked 2');
  });
});
