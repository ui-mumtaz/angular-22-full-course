import { ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { AuthService } from './auth';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { TitleStrategy, provideRouter, withComponentInputBinding, withPreloading } from '@angular/router';
import { SeoTitleStrategy } from './seo/seo-strategy';
import { routes } from './app.routes';
import { SelectivePreload } from './selective-preload';
import { authInterceptor, timingInterceptor } from './http/interceptors';
import { errorInterceptor } from './http/errors';
import { provideClientHydration } from '@angular/platform-browser';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Lesson 55: every request gets the token, and its timing is logged (out: auth → timing, back: reverse)
    // Lesson 56: errorInterceptor shows app-wide toasts (retryInterceptor in http/errors.ts is the practice solution;
    // if you add it, put it AFTER errorInterceptor so the toast only appears for the final error)
    provideHttpClient(withInterceptors([authInterceptor, errorInterceptor, timingInterceptor])),
    provideRouter(
      routes,
      withComponentInputBinding(), // route & query params → inputs
      withPreloading(SelectivePreload), // Lesson 70: preload only routes with data: { preload: true } (was PreloadAllModules)
    ),
    provideClientHydration(),
    { provide: TitleStrategy, useClass: SeoTitleStrategy },   // Lesson 75: title + SEO tags after every navigation
    provideAppInitializer(() => inject(AuthService).restore()),   // Lesson 83: the app waits until a saved token is checked
  ],
};
