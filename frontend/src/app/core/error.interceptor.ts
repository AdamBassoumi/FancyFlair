import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';

import { Notices } from './notices.service';

/** Says what went wrong when an action fails. Pages show their own message when they cannot load. */
export const errorInterceptor: HttpInterceptorFn = (request, next) => {
  const notices = inject(Notices);
  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      if (request.method !== 'GET' && request.url !== '/api/login') {
        notices.error(messageOf(error));
      }
      return throwError(() => error);
    }),
  );
};

export function messageOf(error: HttpErrorResponse): string {
  if (error.status === 401) {
    return 'You are no longer logged in. Log in and try again.';
  }
  return error.error?.message ?? 'The site is not answering. Try again in a moment.';
}
