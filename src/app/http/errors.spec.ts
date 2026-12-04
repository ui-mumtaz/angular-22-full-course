import { TestBed } from '@angular/core/testing';
import { HttpClient, HttpErrorResponse, HttpInterceptorFn, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { EMPTY, TimeoutError, catchError, of } from 'rxjs';
import { Notifier, errorInterceptor, friendly, retryInterceptor } from './errors';

const URL = 'https://dummyjson.com/http/503';

function setup(interceptors: HttpInterceptorFn[] = []) {
  TestBed.configureTestingModule({
    providers: [provideHttpClient(withInterceptors(interceptors)), provideHttpClientTesting()],
  });
  return { http: TestBed.inject(HttpClient), ctrl: TestBed.inject(HttpTestingController) };
}

const fail = (status: number, body: object | null = null) => [body, { status, statusText: 'Error' }] as const;

describe('friendly()', () => {
  it('maps statuses to messages users understand', () => {
    expect(friendly(new HttpErrorResponse({ status: 0 }))).toBe('Check your internet connection.');
    expect(friendly(new HttpErrorResponse({ status: 404, error: { message: "Product with id '99999' not found" } })))
      .toBe("Product with id '99999' not found");
    expect(friendly(new HttpErrorResponse({ status: 503 }))).toBe('Something went wrong on our side. Please try again.');
    expect(friendly(new TimeoutError())).toBe('The server is too slow. Please try again.');   // no status
  });
});

describe('retryInterceptor', () => {
  afterEach(() => vi.useRealTimers());

  it('retries a 503 twice (3 requests in total), then gives up', async () => {
    vi.useFakeTimers();   // Lesson 79: no real waiting (it used to wait 1.6 s)
    const { http, ctrl } = setup([retryInterceptor]);
    let error: HttpErrorResponse | undefined;
    http.get(URL).subscribe({ error: (e) => (error = e) });
    ctrl.expectOne(URL).flush(...fail(503));
    await vi.advanceTimersByTimeAsync(499);
    ctrl.expectNone(URL);                        // not yet: the first retry waits 500 ms
    await vi.advanceTimersByTimeAsync(1);
    ctrl.expectOne(URL).flush(...fail(503));
    await vi.advanceTimersByTimeAsync(1000);
    ctrl.expectOne(URL).flush(...fail(503));
    expect(error?.status).toBe(503);
    ctrl.verify();
  });

  it('does not retry a 404: exactly one request', () => {
    const { http, ctrl } = setup([retryInterceptor]);
    let error: HttpErrorResponse | undefined;
    http.get('https://dummyjson.com/products/99999').subscribe({ error: (e) => (error = e) });
    ctrl.expectOne('https://dummyjson.com/products/99999').flush(...fail(404, { message: 'not found' }));
    expect(error?.status).toBe(404);
    ctrl.verify();
  });

  it('never retries a post', () => {
    const { http, ctrl } = setup([retryInterceptor]);
    http.post(URL, {}).subscribe({ error: () => undefined });
    ctrl.expectOne(URL).flush(...fail(503));
    ctrl.verify();
  });
});

describe('Notifier', () => {
  it('does not show a message that is already on screen', () => {
    const notifier = TestBed.inject(Notifier);
    notifier.show('Check your internet connection.');
    notifier.show('Check your internet connection.');
    expect(notifier.messages()).toEqual(['Check your internet connection.']);
  });
});

describe('errorInterceptor', () => {
  it('shows a toast AND still passes the error to the caller', () => {
    const { http, ctrl } = setup([errorInterceptor]);
    let status = 0;
    http.get('https://dummyjson.com/auth/me').subscribe({ error: (e: HttpErrorResponse) => (status = e.status) });
    ctrl.expectOne('https://dummyjson.com/auth/me').flush(...fail(401, { message: 'Invalid/Expired Token!' }));
    expect(TestBed.inject(Notifier).messages()).toEqual(['Please log in again.']);
    expect(status).toBe(401);
  });
});

describe('catchError', () => {
  it('turns an error into a fallback value, or completes quietly with EMPTY', () => {
    const { http, ctrl } = setup();
    const seen: string[] = [];
    http.get<string[]>(URL).pipe(catchError(() => of(['saved']))).subscribe((v) => seen.push(`value ${v}`));
    http.get(URL).pipe(catchError(() => EMPTY)).subscribe({
      next: () => seen.push('next'), error: () => seen.push('error'), complete: () => seen.push('complete'),
    });
    ctrl.match(URL).forEach((r) => r.flush(...fail(503)));
    expect(seen).toEqual(['value saved', 'complete']);
  });
});
