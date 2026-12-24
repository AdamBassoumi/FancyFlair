import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { APP_INITIALIZER } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, TitleStrategy, withInMemoryScrolling } from '@angular/router';

import { AppComponent } from './app/app.component';
import { errorInterceptor } from './app/core/error.interceptor';
import { PageTitle } from './app/core/page-title';
import { Session } from './app/core/session.service';
import { routes } from './app/routes';

bootstrapApplication(AppComponent, {
  providers: [
    provideHttpClient(withInterceptors([errorInterceptor])),
    provideRouter(routes, withInMemoryScrolling({ scrollPositionRestoration: 'enabled' })),
    { provide: TitleStrategy, useClass: PageTitle },
    // The pages must know who is logged in before the first one opens.
    {
      provide: APP_INITIALIZER,
      multi: true,
      deps: [Session],
      useFactory: (session: Session) => () => session.refresh(),
    },
  ],
}).catch((error) => console.error(error));
