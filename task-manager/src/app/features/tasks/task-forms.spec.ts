import { TestBed } from '@angular/core/testing';
import { Location } from '@angular/common';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { TaskStore } from './task-store';

describe('Task forms', () => {
  let harness: RouterTestingHarness;
  let store: TaskStore;

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding())],
    });
    store = TestBed.inject(TaskStore);
    store.add('Plan the store');
    store.add('Write the tests');
    harness = await RouterTestingHarness.create();
  });

  const el = () => harness.routeNativeElement!;
  const errors = () => [...el().querySelectorAll('[data-testid=title-error]')].map((p) => p.textContent!.trim());

  async function type(selector: string, value: string) {
    const field = el().querySelector<HTMLInputElement>(selector)!;
    field.value = value;
    field.dispatchEvent(new Event('input'));
    await harness.fixture.whenStable();
  }

  async function submit(formTestId: string) {
    el().querySelector<HTMLButtonElement>(`[data-testid=${formTestId}] button`)!.click();
    await harness.fixture.whenStable();
  }

  it('adds a task and clears the field without an error', async () => {
    await harness.navigateByUrl('/tasks');
    await type('[data-testid=add-form] input', '  Ship the edit page  ');
    await submit('add-form');
    expect(store.tasks().map((t) => t.title)).toEqual(['Plan the store', 'Write the tests', 'Ship the edit page']);
    expect(el().querySelector<HTMLInputElement>('[data-testid=add-form] input')!.value).toBe('');
    expect(errors()).toEqual([]);
  });

  it('refuses spaces and duplicates', async () => {
    await harness.navigateByUrl('/tasks');
    await type('[data-testid=add-form] input', '   ');
    await submit('add-form');
    expect(errors()).toEqual(['Spaces alone are not a title.']);
    await type('[data-testid=add-form] input', 'write the tests');
    expect(errors()).toEqual(['You already have this task.']);
    expect(store.total()).toBe(2);
  });

  it('edits a task and goes back to the list', async () => {
    const id = store.tasks()[1].id;
    await harness.navigateByUrl(`/tasks/${id}`);
    await type('[data-testid=edit-form] textarea', 'Cover both forms.');
    await submit('edit-form');
    expect(store.tasks()[1]).toMatchObject({ title: 'Write the tests', notes: 'Cover both forms.' });
    expect(TestBed.inject(Location).path()).toBe('/tasks');
  });

  it('shows "Task not found" for an unknown id', async () => {
    await harness.navigateByUrl('/tasks/nope');
    expect(el().querySelector('h1')!.textContent).toBe('Task not found');
  });
});
