import { Routes } from '@angular/router';
import { unsavedChangesGuard } from './features/tasks/unsaved-changes.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'tasks', pathMatch: 'full' },
  { path: 'tasks', loadComponent: () => import('./features/tasks/task-list-page'), title: 'Tasks · TaskFlow' },
  { path: 'tasks/:id', loadComponent: () => import('./features/tasks/task-detail-page'), title: 'Edit task · TaskFlow',
    canDeactivate: [unsavedChangesGuard] },
  { path: 'board', loadComponent: () => import('./features/board/board-page'), title: 'Board · TaskFlow' },
  { path: 'login', loadComponent: () => import('./features/auth/login-page'), title: 'Log in · TaskFlow' },
  { path: '**', loadComponent: () => import('./shared/not-found-page'), title: 'Not found · TaskFlow' },
];
