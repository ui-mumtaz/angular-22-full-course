import { TestBed } from '@angular/core/testing';
import BundleDemo from './bundle-demo';
import { toCsv } from './report-export';

describe('BundleDemo (Lesson 70)', () => {
  it('loads the CSV code on click and shows the report', async () => {
    const fixture = TestBed.createComponent(BundleDemo);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('pre')).toBeNull();

    (fixture.nativeElement.querySelector('button') as HTMLButtonElement).click();
    await fixture.componentInstance.exportCsv();
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('pre').textContent).toContain('Keyboard,49.99,2,99.98');
  });

  it('toCsv adds a header and a total column', () => {
    expect(toCsv([{ name: 'Mouse', price: 19.5, qty: 2 }])).toBe('name,price,qty,total\nMouse,19.50,2,39.00');
  });
});
