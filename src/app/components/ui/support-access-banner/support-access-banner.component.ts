import {
  Component,
  effect,
  inject,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { lastValueFrom } from 'rxjs';
import { AppModule } from '../../../app.module';
import {
  getRemainingTime,
} from '../../../helper/support-access.helper';
import { MySupportAccess } from '../../../models/support-access.model';
import { StudioRolePermissionService } from '../../../services/studio-role-permission.service';
import { StudioService } from '../../../services/studio.service';
import { StudioStore } from '../../../services/studio.store';
import { SupportAccessService } from '../../../services/support-access.service';

/**
 * Shows the remaining temporary support access of the logged in moderator.
 * The ticker is created inside an effect and cleared by its cleanup callback,
 * so switching studios or leaving the page never leaves an interval behind.
 */
@Component({
  selector: 'app-support-access-banner',
  imports: [AppModule],
  templateUrl: './support-access-banner.component.html',
  styleUrl: './support-access-banner.component.scss',
})
export class SupportAccessBannerComponent {
  private readonly studioStore = inject(StudioStore);
  private readonly studioService = inject(StudioService);
  private readonly supportAccessService = inject(SupportAccessService);
  private readonly studioRolePermissionService = inject(
    StudioRolePermissionService,
  );
  private readonly router = inject(Router);
  private readonly transloco = inject(TranslocoService);

  readonly access = signal<MySupportAccess | null>(null);
  readonly studioName = signal('');
  readonly now = signal(Date.now());

  private requestId = 0;

  constructor() {
    effect((onCleanup) => {
      const studio = this.studioStore.getActive();
      const studioId = studio?.id ?? null;
      const currentRequestId = ++this.requestId;

      this.studioName.set(studio?.name ?? '');
      this.access.set(null);
      this.now.set(Date.now());

      if (!studioId) return;

      void this.load(studioId, currentRequestId);

      const timer = setInterval(() => {
        const current = this.access();
        if (!current) return;

        this.now.set(Date.now());
        if (new Date(current.expiresAt).getTime() <= Date.now()) {
          clearInterval(timer);
          void this.handleExpired(studioId);
          return;
        }

        // Detect an early revoke or an extension made by an admin.
        void this.refresh(studioId, currentRequestId);
      }, 30_000);

      onCleanup(() => clearInterval(timer));
    });
  }

  public remainingLabel(expiresAt: string): string {
    const remaining = getRemainingTime(expiresAt, this.now());
    if (remaining.expired) {
      return this.transloco.translate(
        'Administration.SupportAccess.Banner.Expired',
      );
    }
    if (remaining.days > 0) {
      return this.transloco.translate(
        'Administration.SupportAccess.Remaining.DaysHours',
        { days: remaining.days, hours: remaining.hours },
      );
    }
    if (remaining.hours > 0) {
      return this.transloco.translate(
        'Administration.SupportAccess.Remaining.HoursMinutes',
        { hours: remaining.hours, minutes: remaining.minutes },
      );
    }
    return this.transloco.translate(
      'Administration.SupportAccess.Remaining.Minutes',
      { minutes: remaining.minutes },
    );
  }

  private async load(studioId: string, requestId: number) {
    const access = await this.supportAccessService.getMySupportAccess(studioId);
    if (requestId !== this.requestId) return;

    this.now.set(Date.now());
    this.access.set(access);

    if (access && new Date(access.expiresAt).getTime() <= Date.now()) {
      await this.handleExpired(studioId);
    }
  }

  private async refresh(studioId: string, requestId: number) {
    const access = await this.supportAccessService.getMySupportAccess(studioId);
    if (requestId !== this.requestId) return;

    this.now.set(Date.now());
    if (!access) {
      await this.handleExpired(studioId);
      return;
    }
    this.access.set(access);
  }

  private async handleExpired(studioId: string) {
    this.access.set(null);
    this.studioRolePermissionService.invalidatePermissionCache(studioId);

    try {
      const studios = await lastValueFrom(this.studioService.getMyStudios());

      if (!studios.length) {
        this.studioStore.setStudios([]);
        await this.router.navigate(['/admin/no-studio']);
        return;
      }

      // The access may have been extended right before the ticker expired.
      if (studios.some((studio) => studio.id === studioId)) {
        const requestId = ++this.requestId;
        await this.load(studioId, requestId);
      }
    } catch {
      this.studioStore.setStudios([]);
      await this.router.navigate(['/admin/no-studio']);
    }
  }
}
