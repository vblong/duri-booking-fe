import { Component, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { RouterOutlet } from '@angular/router';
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
  iconRegistry = inject(MatIconRegistry);
  sanitizer = inject(DomSanitizer);
  lastReload: number = 0;
  private readonly swUpdate = inject(SwUpdate);

  constructor() {
    if (this.swUpdate.isEnabled) {
      this.swUpdate.versionUpdates
        .pipe(
          takeUntilDestroyed(),
          filter(
            (evt): evt is VersionReadyEvent => evt.type === 'VERSION_READY',
          ),
        )
        .subscribe(() => {
          document.location.reload();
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
        if (now - this.lastReload > Constants.RELOAD_INTERVAL_MINUTES) {
          localStorage.setItem('lastReload', now.toString());
          document.location.reload();
        }
      }
    });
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
}
