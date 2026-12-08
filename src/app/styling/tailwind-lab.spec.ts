import { TestBed } from '@angular/core/testing';
import TailwindLab from './tailwind-lab';

describe('TailwindLab', () => {
  afterEach(() => { document.documentElement.classList.remove('dark'); localStorage.clear(); });

  it('gives each stock badge its full class names', async () => {
    const fixture = TestBed.createComponent(TailwindLab);
    await fixture.whenStable();
    const badges = [...fixture.nativeElement.querySelectorAll('.badge')] as HTMLElement[];
    expect(badges.map((b) => b.classList.contains('bg-green-100') || b.classList.contains('bg-amber-100') || b.classList.contains('bg-red-100'))).toEqual([true, true, true]);
    expect(badges[2].className).toContain('text-red-800');
  });

  it('rings the picked card (one class per key)', async () => {
    const fixture = TestBed.createComponent(TailwindLab);
    await fixture.whenStable();
    const cards = [...fixture.nativeElement.querySelectorAll('article')] as HTMLElement[];
    expect(cards[0].classList).toContain('ring-2');
    expect(cards[0].classList).toContain('ring-brand');
    cards[1].click();
    await fixture.whenStable();
    expect(cards[0].classList).not.toContain('ring-2');
    expect(cards[1].classList).toContain('ring-brand');
  });

  it('puts the dark class on <html> when you toggle it', async () => {
    const fixture = TestBed.createComponent(TailwindLab);
    await fixture.whenStable();
    const toggle = fixture.nativeElement.querySelector('#theme-toggle') as HTMLButtonElement;
    toggle.click();
    await fixture.whenStable();
    expect(document.documentElement.classList).toContain('dark');
    expect(toggle.textContent).toContain('Light mode');
  });

  it('marks the favourite button with aria-pressed', async () => {
    const fixture = TestBed.createComponent(TailwindLab);
    await fixture.whenStable();
    const fav = fixture.nativeElement.querySelector('#fav') as HTMLButtonElement;
    expect(fav.getAttribute('aria-pressed')).toBe('false');
    fav.click();
    await fixture.whenStable();
    expect(fav.getAttribute('aria-pressed')).toBe('true');
  });
});
