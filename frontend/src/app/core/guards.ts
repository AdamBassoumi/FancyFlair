import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { Session } from './session.service';

export const needsLogin: CanActivateFn = (_, state) =>
  !!inject(Session).me || inject(Router).createUrlTree(['/login'], { queryParams: { next: state.url } });

export const needsShop: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const loggedIn = needsLogin(route, state);
  return loggedIn === true ? !!inject(Session).me?.shopId || router.createUrlTree(['/sell']) : loggedIn;
};
