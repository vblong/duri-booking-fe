import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { SwUpdate, VersionReadyEvent } from '@angular/service-worker';
import { filter } from 'rxjs';
import { Constants } from './constants';
import { LoadingComponent } from './components/ui/loading/loading.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, LoadingComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit {
  private readonly iconRegistry = inject(MatIconRegistry);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly swUpdate = inject(SwUpdate);

  lastReload: number = 0;

  constructor() {
    if (this.swUpdate.isEnabled) {
      this.swUpdate.versionUpdates
        .pipe(
          takeUntilDestroyed(),
          filter(
            (evt): evt is VersionReadyEvent => evt.type === 'VERSION_READY',
          ),
        )
        .subscribe((evt) => {
          const getEpoch = (appData?: object) =>
            (appData as { breakingEpoch?: number } | undefined)
              ?.breakingEpoch ?? 0;
          // Non-breaking versions are picked up by the next reload below
          if (
            getEpoch(evt.latestVersion.appData) >
            getEpoch(evt.currentVersion.appData)
          ) {
            document.location.reload();
          }
        });
    }

    this.lastReload = Date.now();
    localStorage.setItem('lastReload', this.lastReload.toString());

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        const now = Date.now();
        this.lastReload = Number.parseInt(
          localStorage.getItem('lastReload') ?? Date.now().toString(),
        );
        if (now - this.lastReload > Constants.RELOAD_INTERVAL_MS) {
          localStorage.setItem('lastReload', now.toString());
          document.location.reload();
        }
      }
    });

    this.saveCurrentRoute();
    this.loadLastSavedRoute();
  }

  ngOnInit(): void {
    this.iconRegistry.addSvgIcon(
      'nail',
      this.sanitizer.bypassSecurityTrustResourceUrl(
        '/assets/images/fingernail-svgrepo-com-rose.svg',
      ),
    );
    this.iconRegistry.addSvgIcon(
      'subscription_plan',
      this.sanitizer.bypassSecurityTrustResourceUrl(
        '/assets/images/subscription_plan_icon.svg',
      ),
    );
  }

  private saveCurrentRoute() {
    this.router.events
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        filter((event) => event instanceof NavigationEnd),
      )
      .subscribe((event: any) => {
        localStorage.setItem('lastUrl', event.urlAfterRedirects);
      });
  }

  private loadLastSavedRoute() {
    const lastUrl = localStorage.getItem('lastUrl');
    if (globalThis.location.pathname === '/' && lastUrl && lastUrl !== '/') {
      this.router.navigateByUrl(lastUrl);
    }
  }
}
