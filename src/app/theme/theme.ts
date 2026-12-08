import { DOCUMENT, Injectable, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export type ThemeMode = 'light' | 'dark' | 'system';
const KEY = 'theme';

@Injectable({ providedIn: 'root' })
export class Theme {
  private readonly doc = inject(DOCUMENT);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  // the system setting: only a browser knows it (no server, and no matchMedia in unit tests)
  private readonly media = this.browser ? (this.doc.defaultView?.matchMedia?.('(prefers-color-scheme: dark)') ?? null) : null;
  private readonly systemDark = signal(this.media?.matches ?? false);

  readonly mode = signal<ThemeMode>(this.browser ? readSaved() : 'system');
  readonly dark = computed(() => this.mode() === 'dark' || (this.mode() === 'system' && this.systemDark()));

  constructor() {
    this.media?.addEventListener('change', (e) => this.systemDark.set(e.matches));
    effect(() => {
      this.doc.documentElement.classList.toggle('dark', this.dark());
      if (this.browser) localStorage.setItem(KEY, this.mode());
    });
  }
}

function readSaved(): ThemeMode {
  const saved = localStorage.getItem(KEY);
  return saved === 'light' || saved === 'dark' ? saved : 'system';
}
