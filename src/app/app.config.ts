import {
  ApplicationConfig,
  DestroyRef,
  inject,
  isDevMode,
  provideAppInitializer,
  provideZoneChangeDetection,
} from '@angular/core';
import { provideRouter } from '@angular/router';

import {
  provideHttpClient,
  withFetch,
  withInterceptors,
} from '@angular/common/http';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideServiceWorker } from '@angular/service-worker';
import { provideTransloco, TranslocoService } from '@jsverse/transloco';
import { provideQuillConfig } from 'ngx-quill';
import { ALL_LANGUAGES } from '../../transloco.config';
import { routes } from './app.routes';
import { apiRedirectInterceptor } from './interceptors/api-redirect.interceptor';
import { authInterceptor } from './interceptors/auth.interceptor';
import { loadingInterceptor } from './interceptors/loading.interceptor';
import { TranslocoHttpLoader } from './transloco-loader';
import { AuthService } from './services/auth.service';
import { PwaInstallService } from './services/pwa-install.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { User } from './models/user.model';

const QUILL_MODULE = {
  toolbar: [
    ['bold', 'italic', 'underline', 'strike'], // toggled buttons
    ['blockquote', 'code-block'],

    [{ header: 1 }, { header: 2 }], // custom button values
    [{ list: 'ordered' }, { list: 'bullet' }],
    [{ script: 'sub' }, { script: 'super' }], // superscript/subscript
    [{ indent: '-1' }, { indent: '+1' }], // outdent/indent
    [{ direction: 'rtl' }], // text direction

    [{ size: ['small', false, 'large', 'huge'] }], // custom dropdown
    [{ header: [1, 2, 3, 4, 5, 6, false] }],

    [{ color: [] }, { background: [] }], // dropdown with defaults from theme
    [{ font: [] }],
    [{ align: [] }],

    ['clean'], // remove formatting button

    ['link', 'image', 'video'], // link and image, video
  ],
};

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    // provideClientHydration(withEventReplay()),
    provideAnimationsAsync(),
    provideHttpClient(withFetch()),
    provideHttpClient(
      withInterceptors([
        apiRedirectInterceptor,
        authInterceptor,
        loadingInterceptor,
      ]),
    ),
    provideQuillConfig({
      modules: QUILL_MODULE,
    }),
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerWhenStable:30000',
    }),
    provideHttpClient(),
    provideTransloco({
      config: {
        availableLangs: ALL_LANGUAGES.map((e) => e.key),
        defaultLang: 'de',
        // Remove this option if your application doesn't support changing language in runtime.
        reRenderOnLangChange: true,
        prodMode: !isDevMode(),
      },
      loader: TranslocoHttpLoader,
    }),
    provideAppInitializer(() => {
      // Instantiate early so `beforeinstallprompt` is never missed
      inject(PwaInstallService);
    }),
    provideAppInitializer(() => {
      const transloco = inject(TranslocoService);
      const authService = inject(AuthService);
      const destroyRef = inject(DestroyRef);
      authService.user$
        .pipe(takeUntilDestroyed(destroyRef))
        .subscribe((u: User | null) => {
          if (u && ALL_LANGUAGES.some((l) => l.key === u?.language)) {
            localStorage.setItem('lang', u?.language);
            transloco.setActiveLang(u.language);
          } else {
            const savedLang = localStorage.getItem('lang') || 'de';
            transloco.setActiveLang(savedLang);
          }
        });
    }),
  ],
};
