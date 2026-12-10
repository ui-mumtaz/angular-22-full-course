import { TestBed } from '@angular/core/testing';
import { TaskStore } from './task-store';

describe('TaskStore (Lesson 19.2)', () => {
  beforeEach(() => localStorage.clear());

  it('adds a task and the counts follow on their own', () => {
    const store = TestBed.inject(TaskStore);
    store.add('  Write the lesson  ');
    store.add('Record the voice');
    expect(store.tasks().map((t) => t.title)).toEqual(['Write the lesson', 'Record the voice']);
    expect([store.total(), store.openCount(), store.doneCount()]).toEqual([2, 2, 0]);
  });

  it('updates counts that were already read (new array, not push)', () => {
    const store = TestBed.inject(TaskStore);
    expect(store.total()).toBe(0); // read first, like the template does
    store.add('A');
    expect(store.total()).toBe(1);
    expect(store.doneCount()).toBe(0);
    store.toggle(store.tasks()[0].id);
    expect(store.doneCount()).toBe(1);
  });

  it('toggles a task without touching the old array', () => {
    const store = TestBed.inject(TaskStore);
    store.add('A');
    const before = store.tasks();
    store.toggle(before[0].id);
    expect(store.tasks()).not.toBe(before);
    expect(before[0].done).toBe(false);
    expect([store.openCount(), store.doneCount()]).toEqual([0, 1]);
  });

  it('removes a task', () => {
    const store = TestBed.inject(TaskStore);
    store.add('A');
    store.add('B');
    store.remove(store.tasks()[0].id);
    expect(store.tasks().map((t) => t.title)).toEqual(['B']);
  });

  it('saves to localStorage after the effect runs', () => {
    const store = TestBed.inject(TaskStore);
    store.add('Persist me');
    expect(localStorage.getItem('taskflow.tasks')).toBeNull(); // the effect has not run yet
    TestBed.tick();
    expect(JSON.parse(localStorage.getItem('taskflow.tasks')!)[0].title).toBe('Persist me');
  });

  it('loads saved tasks on start', () => {
    localStorage.setItem('taskflow.tasks', JSON.stringify([{ id: '1', title: 'Saved', done: true, createdAt: 1 }]));
    const store = TestBed.inject(TaskStore);
    expect(store.tasks()[0].title).toBe('Saved');
    expect(store.doneCount()).toBe(1);
  });

  it('survives broken data in localStorage', () => {
    localStorage.setItem('taskflow.tasks', '{oops');
    const store = TestBed.inject(TaskStore);
    expect(store.tasks()).toEqual([]);
  });
});
