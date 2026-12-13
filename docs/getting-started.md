# Getting started: Node.js + the Angular CLI (Lessons 1.1 and 1.2)

Checked on Windows 11 on 2026-12-13, for the re-recorded Lessons 1.1 and 1.2.
📺 Watch the lessons on YouTube: [AI Learning Stack](https://www.youtube.com/@AILearningStack)

## What you need
- Basic HTML and CSS, and a little JavaScript (variables, functions, arrays). TypeScript comes in Module 2.
- **Node.js ^22.22.3, ^24.15.0 or ^26.0.0** for Angular 22. On 2026-12-13, nodejs.org offered **v26.15.0 LTS**.
  Pick LTS, not Current. On Windows use the Windows Installer (.msi), on a Mac the .pkg; on Linux, or to switch versions, use a version manager (nvm or fnm).

## Commands (real output from the lesson)

```bash
node -v                       # v22.23.4 (any 22 / 24 / 26 works)
npm -v                        # 10.9.9
npm install -g @angular/cli   # added 99 packages in 15s
ng version                    # Angular CLI : 22.3.1
ng help                       # new, generate, serve, build, test, add, update, ...
```

Open a **new** terminal after installing Node. An old one doesn't know about it yet.

## Common errors

| Error | Fix |
|---|---|
| `node : The term 'node' is not recognized ...` | Close the terminal, open a new one, try again. Still failing? Restart once. |
| `ng.ps1 cannot be loaded because running scripts is disabled on this system` (Windows PowerShell) | `ng.cmd version`, or `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` (only your user account) |
| `permission denied (EACCES)` on Mac / Linux | Don't use `sudo`. Use a version manager (nvm, fnm) so global packages go to your own user folder. |

## The counter from Lesson 1.1

The tiny component shown in Lesson 1.1, built and run with Angular 22:

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-counter',
  template: `
    <h1>Hello, {{ name() }}!</h1>
    <p>You clicked {{ count() }} times.</p>

    <button (click)="increment()">Click me</button>

    @if (count() >= 5) {
      <p>Wow, you really like clicking!</p>
    }
  `,
})
export class Counter {
  name = signal('Angular 22');
  count = signal(0);

  increment() {
    this.count.update(current => current + 1);
  }
}
```

Try it without installing anything: https://angular.dev/playground
