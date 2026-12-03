import { bootstrapApplication } from '@angular/platform-browser';
import { enableProfiling } from '@angular/core';
import { appConfig } from './app/app.config';
import { App } from './app/app';

// Lesson 71: send Angular's events to the "🅰️ Angular" track in Chrome DevTools > Performance.
// Development mode only; in a production build this call does nothing.
enableProfiling();

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
