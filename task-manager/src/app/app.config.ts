import { ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';
import { authInterceptor } from './core/auth/auth.interceptor';
import { logInterceptor } from './core/log.interceptor';
import { AuthService } from './core/auth/auth.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),       // route params + query params → input()
    provideHttpClient(withInterceptors([logInterceptor, authInterceptor])),   // every request passes the auth interceptor
    provideAppInitializer(() => inject(AuthService).restore()), // the app waits until a saved session is checked
  ],
};
