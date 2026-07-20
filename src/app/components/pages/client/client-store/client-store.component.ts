import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { Studio } from '../../../../models/studio.model';
import { ClientBookingStore } from '../../../../services/client-booking.store';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { StudioStore } from '../../../../services/studio.store';
import { BasePageComponent } from '../../../ui/base-page/base-page.component';
import { DeviceService } from '../../../../services/device.service';

@Component({
  selector: 'app-client-store',
  imports: [
    RouterModule,
    MatIconModule,
    MatButtonModule,
    TranslocoPipe,
    BasePageComponent,
  ],
  templateUrl: './client-store.component.html',
  styleUrl: './client-store.component.scss',
})
export class ClientStoreComponent implements OnInit {
  protected readonly clientBookingStore = inject(ClientBookingStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly studioStore = inject(StudioStore);
  private readonly deviceService = inject(DeviceService);

  studioId!: string;
  studioSlug!: string;
  studioLoading: boolean = true;
  studio: Studio | null = null;
  bookingTypeId: string = '';
  activeRoute: 'about' | 'booking' = 'booking';

  get unOperatedStudio() {
    return (
      !this.studio ||
      this.bookingTypeId === '' ||
      this.clientBookingStore.employee()?.id === ''
    );
  }

  public ngOnInit(): void {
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

        this.studioLoading = false;
      });
  }

  public onGoToAboutUs() {
    this.activeRoute = 'about';
    this.router.navigate([`/place/${this.studio?.handle}/about`]);
  }

  public onGoToBooking() {
    this.activeRoute = 'booking';
    this.router.navigate([`/place/${this.studio?.handle}/booking`]);
  }
}
