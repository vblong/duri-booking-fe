import { Component, inject, OnInit } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { RouterOutlet } from '@angular/router';
import { SwUpdate, VersionReadyEvent } from '@angular/service-worker';
import { filter } from 'rxjs';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit {
  iconRegistry = inject(MatIconRegistry);
  sanitizer = inject(DomSanitizer);
  private readonly swUpdate = inject(SwUpdate);
  private readonly reloadIntervalMinutes = 15;

  constructor() {
    if (this.swUpdate.isEnabled) {
      this.swUpdate.versionUpdates
        .pipe(
          filter(
            (evt): evt is VersionReadyEvent => evt.type === 'VERSION_READY'
          )
        )
        .subscribe(() => {
          document.location.reload();
        });
    }

    let lastReload = Number(localStorage.getItem('lastReload') || 0);
    if (lastReload === 0) {
      lastReload = Date.now();
      localStorage.setItem('lastReloadl', lastReload.toString());
    }

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        const now = Date.now();
        if (now - lastReload > this.reloadIntervalMinutes * 60 * 1000) {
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
        '/assets/images/fingernail-svgrepo-com-rose.svg'
      )
    );
  }
}
