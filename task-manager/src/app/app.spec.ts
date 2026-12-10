import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Title } from '@angular/platform-browser';
import { App } from './app';
import { routes } from './app.routes';
import { TaskStore } from './features/tasks/task-store';

describe('TaskFlow app shell (Lesson 19.1)', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes, withComponentInputBinding())],
    });
  });

  it('shows the header with the brand and the nav links', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const nav = (fixture.nativeElement as HTMLElement).querySelector('nav')!;
    expect(nav.textContent).toContain('TaskFlow');
    expect([...nav.querySelectorAll('a')].map((a) => a.textContent!.trim())).toEqual(['TaskFlow', 'Tasks', 'Board', 'Log in']);
  });

  it('redirects / to /tasks', async () => {
    await RouterTestingHarness.create('/');
    expect(TestBed.inject(Router).url).toBe('/tasks');
  });

  it('passes the :id from the URL into the input()', async () => {
    localStorage.clear();
    TestBed.inject(TaskStore).add('Task with id');
    const id = TestBed.inject(TaskStore).tasks()[0].id;
    const harness = await RouterTestingHarness.create(`/tasks/${id}`);
    expect(harness.routeNativeElement!.querySelector('input')!.value).toBe('Task with id');
  });

  it('sets the page title from the route', async () => {
    await RouterTestingHarness.create('/board');
    expect(TestBed.inject(Title).getTitle()).toBe('Board · TaskFlow');
  });

  it('unknown URLs get the not-found page, known ones never do', async () => {
    const harness = await RouterTestingHarness.create('/nope');
    expect(harness.routeNativeElement?.textContent).toContain('Page not found');
    await harness.navigateByUrl('/board');
    expect(harness.routeNativeElement?.textContent).not.toContain('Page not found');
  });
});
