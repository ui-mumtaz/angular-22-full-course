import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { PreloadAllModules, provideRouter, withComponentInputBinding, withPreloading } from '@angular/router';
import { routes } from './app.routes';
import { authInterceptor, timingInterceptor } from './http/interceptors';
import { errorInterceptor } from './http/errors';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Lesson 55: every request gets the token, and its timing is logged (out: auth → timing, back: reverse)
    // Lesson 56: errorInterceptor shows app-wide toasts (retryInterceptor in http/errors.ts is the practice solution;
    // if you add it, put it AFTER errorInterceptor so the toast only appears for the final error)
    provideHttpClient(withInterceptors([authInterceptor, errorInterceptor, timingInterceptor])),
    provideRouter(
      routes,
      withComponentInputBinding(),             // route & query params → inputs
      withPreloading(PreloadAllModules),       // download lazy pages in the background after startup
    ),
  ],
};
