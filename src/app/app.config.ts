import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { PreloadAllModules, provideRouter, withComponentInputBinding, withPreloading } from '@angular/router';
import { routes } from './app.routes';
import { authInterceptor, timingInterceptor } from './http/interceptors';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Lesson 55: every request gets the token, and its timing is logged (out: auth → timing, back: reverse)
    provideHttpClient(withInterceptors([authInterceptor, timingInterceptor])),
    provideRouter(
      routes,
      withComponentInputBinding(),             // route & query params → inputs
      withPreloading(PreloadAllModules),       // download lazy pages in the background after startup
    ),
  ],
};
