import { DeferBlockBehavior, DeferBlockState, TestBed } from '@angular/core/testing';
import DeferDemo from './defer-demo';

const shown = (el: HTMLElement) => ['placeholder', 'loading', 'error', 'chart'].filter((c) => el.querySelector('.' + c)).join(',');

describe('DeferDemo (Lesson 69)', () => {
  beforeEach(() => TestBed.configureTestingModule({ deferBlockBehavior: DeferBlockBehavior.Manual }));

  it('walks through placeholder → loading → complete', async () => {
    const f = TestBed.createComponent(DeferDemo); f.detectChanges();
    const [block] = await f.getDeferBlocks();
    const states = [shown(f.nativeElement)];
    await block.render(DeferBlockState.Loading); states.push(shown(f.nativeElement));
    await block.render(DeferBlockState.Complete); states.push(shown(f.nativeElement));
    expect(states).toEqual(['placeholder', 'loading', 'chart']);
  });

  it('shows the error block, and the error is final', async () => {
    const f = TestBed.createComponent(DeferDemo); f.detectChanges();
    const [block] = await f.getDeferBlocks();
    await block.render(DeferBlockState.Error);
    await block.render(DeferBlockState.Complete);
    expect(shown(f.nativeElement)).toBe('error');
  });
});
