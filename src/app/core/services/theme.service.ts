import { computed, inject, Injectable, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';

export type Theme = 'light' | 'dark';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly storageKey = 'hekaya-theme';

  private readonly _theme = signal<Theme>(this.getInitialTheme());

  readonly theme = this._theme.asReadonly();
  readonly isDarkMode = computed(() => this._theme() === 'dark');

  constructor() {
    this.applyTheme(this._theme());
  }

  toggleTheme(): void {
    const newTheme = this._theme() === 'light' ? 'dark' : 'light';

    this.setTheme(newTheme);
  }

  setTheme(theme: Theme): void {
    this._theme.set(theme);

    this.applyTheme(theme);

    localStorage.setItem(this.storageKey, theme);
  }

  private applyTheme(theme: Theme): void {
    const html = this.document.documentElement;

    html.classList.toggle('dark', theme === 'dark');
  }

  private getInitialTheme(): Theme {
    if (typeof localStorage === 'undefined') {
      return 'light';
    }

    const savedTheme = localStorage.getItem(this.storageKey);

    return savedTheme === 'dark' ? 'dark' : 'light';
  }
}
