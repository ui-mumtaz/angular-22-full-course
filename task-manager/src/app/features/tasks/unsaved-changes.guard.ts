import { CanDeactivateFn } from '@angular/router';
import TaskDetailPage from './task-detail-page';

/** Ask before leaving the edit page with changes that were not saved. */
export const unsavedChangesGuard: CanDeactivateFn<TaskDetailPage> = (page) =>
  !page.editForm().dirty() || confirm('You have unsaved changes. Leave anyway?');
