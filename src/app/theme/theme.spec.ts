import { TestBed } from '@angular/core/testing';
import { Theme } from './theme';

// a fake system setting we can switch, like the real MediaQueryList
function fakeSystem(dark: boolean) {
  const listeners: ((e: { matches: boolean }) => void)[] = [];
  const media = {
    matches: dark,
    addEventListener: (_: string, fn: (e: { matches: boolean }) => void) => listeners.push(fn),
    switchTo(next: boolean) { media.matches = next; listeners.forEach((fn) => fn({ matches: next })); },
  };
  vi.stubGlobal('matchMedia', () => media);
  return media;
}

describe('Theme', () => {
  afterEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
    vi.unstubAllGlobals();
  });

  it('starts from the saved choice', () => {
    localStorage.setItem('theme', 'dark');
    const theme = TestBed.inject(Theme);
    TestBed.tick();
    expect(theme.mode()).toBe('dark');
    expect(document.documentElement.classList).toContain('dark');
  });

  it('saves a new choice and updates <html>', () => {
    const theme = TestBed.inject(Theme);
    theme.mode.set('dark');
    TestBed.tick();
    expect(localStorage.getItem('theme')).toBe('dark');
    theme.mode.set('light');
    TestBed.tick();
    expect(localStorage.getItem('theme')).toBe('light');
    expect(document.documentElement.classList).not.toContain('dark');
  });

  it('follows the system in system mode, also when it changes', () => {
    const system = fakeSystem(true);
    const theme = TestBed.inject(Theme);
    TestBed.tick();
    expect(theme.mode()).toBe('system');
    expect(theme.dark()).toBe(true);
    system.switchTo(false);
    TestBed.tick();
    expect(document.documentElement.classList).not.toContain('dark');
  });

  it('ignores a broken saved value', () => {
    localStorage.setItem('theme', 'purple');
    expect(TestBed.inject(Theme).mode()).toBe('system');
  });
});
