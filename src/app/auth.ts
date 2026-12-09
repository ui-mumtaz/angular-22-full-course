import { PLATFORM_ID, Service, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpContext } from '@angular/common/http';
import { CanActivateFn, CanMatchFn, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { API, SKIP_AUTH, TokenStore } from './http/interceptors';

export interface User {
  name: string;
  role: 'customer' | 'admin';
}

/** What POST /auth/login sends back (dummyjson): a token, and the user, but NO role. */
interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  id: number;
  username: string;
  firstName: string;
}

/** What GET /auth/me sends back: the full user, with a role. */
interface Me {
  id: number;
  firstName: string;
  role: 'admin' | 'moderator' | 'user';
}

const KEY = 'token';
const REFRESH_KEY = 'refresh';
/** How long a new access token lives (dummyjson: expiresInMins). */
export const TOKEN_MINUTES = 30;

/** The payload of a JWT: the middle part, base64url-encoded JSON. Anyone can read it. */
export function readToken(token: string): { exp: number; iat: number; username: string } {
  const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
  return JSON.parse(atob(part));
}

/** exp is in SECONDS since 1970; Date.now() is in MILLISECONDS. A token we can't read counts as expired. */
export function isExpired(token: string, now = Date.now()): boolean {
  try {
    return readToken(token).exp * 1000 <= now;
  } catch {
    return true;
  }
}

@Service()
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly tokens = inject(TokenStore);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));

  private readonly _user = signal<User | null>(null);
  readonly user = this._user.asReadonly();
  readonly isLoggedIn = computed(() => this._user() !== null);
  readonly isAdmin = computed(() => this._user()?.role === 'admin');

  /** POST username + password → token → GET /auth/me for the role. Throws on 400. */
  async login(username: string, password: string): Promise<void> {
    const res = await firstValueFrom(
      this.http.post<LoginResponse>(`${API}/auth/login`, { username, password, expiresInMins: TOKEN_MINUTES }),
    );
    this.saveRefresh(res.refreshToken);
    await this.useToken(res.accessToken);
  }

  private refreshing: Promise<void> | null = null;

  /** Lesson 18.4: trade the refresh token for a new access token. Callers at the same time share ONE request. */
  refresh(): Promise<void> {
    this.refreshing ??= this.refreshOnce().finally(() => (this.refreshing = null));
    return this.refreshing;
  }

  /** A usable access token? An expired one gets ONE refresh. false = the session is really over. */
  async ensureToken(): Promise<boolean> {
    const token = this.tokens.token();
    if (token && !isExpired(token)) return true;
    try {
      await this.refresh();
      return true;
    } catch {
      return false;
    }
  }

  private async refreshOnce(): Promise<void> {
    const refreshToken = this.browser ? localStorage.getItem(REFRESH_KEY) : null;
    if (!refreshToken) throw new Error('no refresh token');
    const res = await firstValueFrom(
      this.http.post<{ accessToken: string; refreshToken: string }>(
        `${API}/auth/refresh`,
        { refreshToken, expiresInMins: TOKEN_MINUTES },
        { context: new HttpContext().set(SKIP_AUTH, true) },   // no access token needed, and never a refresh for the refresh
      ),
    );
    this.saveRefresh(res.refreshToken);
    this.tokens.token.set(res.accessToken);
    if (this.browser) localStorage.setItem(KEY, res.accessToken);
  }

  private saveRefresh(token: string): void {
    if (this.browser) localStorage.setItem(REFRESH_KEY, token);
  }

  /** On app start: a saved token that hasn't expired logs the user back in. */
  async restore(): Promise<void> {
    if (!this.browser) return;
    const saved = localStorage.getItem(KEY);
    if (!saved) return;
    try {
      if (isExpired(saved)) await this.refresh();       // Lesson 18.4: old access token → ask for a new one
      await this.useToken(this.tokens.token() ?? saved);
    } catch {
      this.logout();                                    // the server said no: forget it everywhere
    }
  }

  logout(): void {
    this._user.set(null);
    this.tokens.token.set(null);
    if (this.browser) {
      localStorage.removeItem(KEY);
      localStorage.removeItem(REFRESH_KEY);
    }
  }

  /** For tests and demos: set a user without a server. */
  signInAs(name: string, role: User['role']): void {
    this._user.set({ name, role });
  }

  private async useToken(token: string): Promise<void> {
    this.tokens.token.set(token);                       // the interceptor sends it from now on
    const me = await firstValueFrom(this.http.get<Me>(`${API}/auth/me`));
    this._user.set({ name: me.firstName, role: me.role === 'admin' ? 'admin' : 'customer' });
    if (this.browser) localStorage.setItem(KEY, token);
  }
}

// Lesson 18.3 + 18.4: one question for every guard: a user, and a token that works (after a refresh, if needed)?
async function hasSession(auth: AuthService): Promise<boolean> {
  if (!auth.isLoggedIn()) return false;
  if (await auth.ensureToken()) return true;
  auth.logout();                                       // no refresh token, or the server said no
  return false;
}

function toLogin(router: Router, returnUrl: string) {
  return router.createUrlTree(['/login'], { queryParams: { returnUrl } });
}

// Pages: logged-in users only; otherwise → /login?returnUrl=…
export const authGuard: CanActivateFn = async (_route, state) => {
  const router = inject(Router);
  return (await hasSession(inject(AuthService))) ? true : toLogin(router, state.url);
};

// Lazy sections: admins only, decided BEFORE the section's code is downloaded
export const adminMatchGuard: CanMatchFn = async (_route, segments) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!(await hasSession(auth))) {
    return toLogin(router, '/' + segments.map((s) => s.path).join('/'));   // keeps /admin/orders
  }
  return auth.isAdmin() ? true : router.createUrlTree(['/forbidden']);       // logged in, wrong role
};

// The login page: someone who is already logged in goes where they were heading
export const guestGuard: CanActivateFn = async (route) => {
  const router = inject(Router);
  if (!(await hasSession(inject(AuthService)))) return true;
  return router.parseUrl(route.queryParamMap.get('returnUrl') ?? '/');
};
