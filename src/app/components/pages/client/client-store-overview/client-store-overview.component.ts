import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { Studio } from '../../../../models/studio.model';
import { StudioStore } from '../../../../services/studio.store';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { WEEKDATES_LOWERCASE } from '../../../../constants';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ClientStoreTeamOverviewComponent } from './client-store-team-overview/client-store-team-overview.component';
import { ClientStoreGaleryComponent } from './client-store-galery/client-store-galery.component';
import {
  StudioEmployeeService,
  UserRelationship,
} from '../../../../services/studio-employee.service';
import { ClientBookingStore } from '../../../../services/client-booking.store';
import { ServiceService } from '../../../../services/service.service';

@Component({
  selector: 'app-client-store-overview',
  imports: [
    TranslocoPipe,
    ClientStoreTeamOverviewComponent,
    ClientStoreGaleryComponent,
  ],
  templateUrl: './client-store-overview.component.html',
  styleUrl: './client-store-overview.component.scss',
})
export class ClientStoreOverviewComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly studioStore = inject(StudioStore);
  private readonly transloco = inject(TranslocoService);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly studioEmployeeService = inject(StudioEmployeeService);
  private readonly clientBookingStore = inject(ClientBookingStore);
  private readonly serviceService = inject(ServiceService);

  studio!: Studio;
  employees: UserRelationship[] = [];
  teamEmployees: UserRelationship[] = [];
  studioId!: string;
  weekdates = WEEKDATES_LOWERCASE;
  translationsLoaded = false;
  mapUrl!: SafeResourceUrl;

  get address(): string {
    return `${this.studio?.name ?? ''} ${this.studio?.street ?? ''} ${this.studio?.streetNumber ?? ''} ${this.studio?.postalCode ?? ''} ${this.studio?.city ?? ''}`;
  }

  public getTranslatedWeekdates(date: string) {
    date = date.charAt(0).toUpperCase() + date.slice(1);
    return this.transloco.translate(`Common.Weekdate.${date}`);
  }

  public getWeekdateOpeningTime(date: string) {
    const from = this?.studio?.[`${date}OpeningTime` as keyof Studio] as string;
    const to = this?.studio?.[`${date}ClosingTime` as keyof Studio] as string;
    if (!from?.length || !to?.length) return '';
    if (from === '00:00:00' && to === '00:00:00') return '';
    return `${from.substring(0, 5)} - ${to.substring(0, 5)}`;
  }

  public ngOnInit() {
    this.route.data
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((dataFromResolver) => {
        let { studio } = dataFromResolver;
        if (studio) {
          this.studio = studio;
          this.studioId = studio.id;
        }

        if (!studio) {
          const studioFromStore = this.studioStore.getActive();
          if (studioFromStore) {
            this.studio = studioFromStore;
            this.studioId = studioFromStore.id;
          }
        }

        this.mapUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
          `https://www.google.com/maps?q=${encodeURIComponent(this.address)}&output=embed`,
        );

        this.loadEmployees();
      });

    this.transloco
      .selectTranslation()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.translationsLoaded = true;
      });
  }

  private async loadEmployees() {
    if (!this.studioId) return;
    const servicesPromise = this.serviceService
      .getServicesByStudioV2(this.studioId)
      .then(() => true)
      .catch(() => false);
    const [employees, servicesLoaded] = await Promise.all([
      this.studioEmployeeService.getByStudioId(this.studio.id),
      servicesPromise,
    ]);
    this.employees = employees;
    if (!servicesLoaded) {
      this.teamEmployees = employees;
      return;
    }

    const selectableEmployeeIds = new Set(
      this.clientBookingStore.selectableEmployee().map((e) => e.id),
    );
    this.teamEmployees = employees.filter((e) =>
      selectableEmployeeIds.has(e.id),
    );
  }
}
