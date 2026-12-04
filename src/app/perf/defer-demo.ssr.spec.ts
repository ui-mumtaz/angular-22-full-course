import { BootstrapContext, bootstrapApplication, provideClientHydration } from '@angular/platform-browser';
import { renderApplication } from '@angular/platform-server';
import { provideServerRendering } from '@angular/ssr';
import DeferDemo from './defer-demo';

describe('DeferDemo on the server (Lesson 74)', () => {
  it('hydrate on viewport: the server HTML has the real chart, not the placeholder', async () => {
    const html = await renderApplication(
      (context: BootstrapContext) => bootstrapApplication(DeferDemo, { providers: [provideServerRendering(), provideClientHydration()] }, context),
      { document: '<html><body><app-defer-demo></app-defer-demo></body></html>', url: '/' },
    );
    expect(html).toMatch(/<app-reviews-chart[^>]*ngh=/);   // the chart was rendered and annotated for hydration
    expect(html).toContain('class="chart');
    expect(html).not.toContain('class="placeholder"');     // Google sees the chart, not "Reviews chart"
  });
});
