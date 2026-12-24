import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { Api } from './api.service';
import { errorInterceptor } from './error.interceptor';
import { needsLogin, needsShop } from './guards';
import { Me } from './models';
import { Notices } from './notices.service';
import { Session } from './session.service';

const lina: Me = { id: 1, name: 'Lina', shopId: null, wishlist: [7], followedShops: [] };

/** Lets the promises that are ready run. */
const settle = () => new Promise((resolve) => setTimeout(resolve));

describe('Session', () => {
  let session: Session;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    });
    session = TestBed.inject(Session);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  const guard = (check: typeof needsLogin) =>
    TestBed.runInInjectionContext(() => check({} as never, { url: '/my-shop' } as never));

  it('treats a failing server as a visitor', async () => {
    const done = session.refresh();
    http.expectOne('/api/me').flush(null, { status: 500, statusText: 'Down' });
    await done;
    expect(session.me).toBeNull();
  });

  it('sends a visitor to the login page and remembers where they were', async () => {
    const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    await session.toggleWish(7);
    expect(navigate).toHaveBeenCalledWith(['/login'], { queryParams: { next: '/' } });
  });

  it('removes a saved product when the heart is used again', async () => {
    session.me = lina;
    const done = session.toggleWish(7);
    await settle();
    http.expectOne({ method: 'DELETE', url: '/api/me/wishlist/7' }).flush(null);
    await settle();
    http.expectOne('/api/me').flush({ ...lina, wishlist: [] });
    await done;
    expect(session.hasWished(7)).toBeFalse();
  });

  it('protects pages by login and by shop', () => {
    expect(String(guard(needsLogin))).toBe('/login?next=%2Fmy-shop');
    expect(String(guard(needsShop))).toBe('/login?next=%2Fmy-shop');
    session.me = lina;
    expect(guard(needsLogin)).toBeTrue();
    expect(String(guard(needsShop))).toBe('/sell');
    session.me = { ...lina, shopId: 3 };
    expect(guard(needsShop)).toBeTrue();
  });

  it('shows the reason the server gives', () => {
    TestBed.inject(Api).openShop({ name: '', description: '' }).subscribe({ error: () => {} });
    http.expectOne('/api/shops').flush({ message: 'You already have a shop.' }, { status: 409, statusText: 'Conflict' });
    const notices = TestBed.inject(Notices);
    expect(notices.current).toEqual({ text: 'You already have a shop.', isError: true });
    notices.close();
  });
});
