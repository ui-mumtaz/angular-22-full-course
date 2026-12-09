import { PLATFORM_ID, Service, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { CanActivateFn, CanMatchFn, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { API, TokenStore } from './http/interceptors';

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
      this.http.post<LoginResponse>(`${API}/auth/login`, { username, password, expiresInMins: 30 }),
    );
    await this.useToken(res.accessToken);
  }

  /** On app start: a saved token that hasn't expired logs the user back in. */
  async restore(): Promise<void> {
    if (!this.browser) return;
    const saved = localStorage.getItem(KEY);
    if (!saved) return;
    if (isExpired(saved)) {
      this.logout();                                    // old token: forget it, no request
      return;
    }
    try {
      await this.useToken(saved);
    } catch {
      this.logout();                                    // the server said no: forget it everywhere
    }
  }

  logout(): void {
    this._user.set(null);
    this.tokens.token.set(null);
    if (this.browser) localStorage.removeItem(KEY);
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

// Lesson 18.3: one question for every guard: is there a user AND a token that still works?
function hasSession(auth: AuthService, tokens: TokenStore): boolean {
  const token = tokens.token();
  if (auth.isLoggedIn() && token && !isExpired(token)) return true;
  if (auth.isLoggedIn()) auth.logout();                // the token ran out while the user was here
  return false;
}

function toLogin(router: Router, returnUrl: string) {
  return router.createUrlTree(['/login'], { queryParams: { returnUrl } });
}

// Pages: logged-in users only; otherwise → /login?returnUrl=…
export const authGuard: CanActivateFn = (_route, state) => {
  const router = inject(Router);
  return hasSession(inject(AuthService), inject(TokenStore)) ? true : toLogin(router, state.url);
};

// Lazy sections: admins only, decided BEFORE the section's code is downloaded
export const adminMatchGuard: CanMatchFn = (_route, segments) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!hasSession(auth, inject(TokenStore))) {
    return toLogin(router, '/' + segments.map((s) => s.path).join('/'));   // keeps /admin/orders
  }
  return auth.isAdmin() ? true : router.createUrlTree(['/forbidden']);       // logged in, wrong role
};

// The login page: someone who is already logged in goes where they were heading
export const guestGuard: CanActivateFn = (route) => {
  const router = inject(Router);
  if (!hasSession(inject(AuthService), inject(TokenStore))) return true;
  return router.parseUrl(route.queryParamMap.get('returnUrl') ?? '/');
};
