import { DatePipe } from '@angular/common';
import { Component, effect, inject, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { SYMBOL } from '../../../../../../enum/symbol.enum';
import { ClientServiceCatalog } from '../../../../../../models/client-service.model';
import { Studio } from '../../../../../../models/studio.model';
import { TimeFormatPipePipe } from '../../../../../../pipes/time-format-pipe.pipe';
import { ClientBookingService } from '../../../../../../services/client-booking.service';
import { ClientBookingStore } from '../../../../../../services/client-booking.store';
import { NotificationService } from '../../../../../../services/notification.service';
import { StudioStore } from '../../../../../../services/studio.store';
import { BasePageComponent } from '../../../../../ui/base-page/base-page.component';
import { ConfirmationDialogComponent } from '../../../../../ui/dialogs/confirmation/confirmation-dialog.component';
import { bookingTimeStringToZonedDateTime } from '../../../../../../helper/datetime.helper';
import { environment } from '../../../../../../../environments/environment';
import { Temporal } from '@js-temporal/polyfill';
import { StudioSettingsService } from '../../../../../../services/studio-settings.service';
import { StudioSetting } from '../../../../../../models/studio-settings.model';

@Component({
  selector: 'app-confirm',
  imports: [
    MatButtonModule,
    TranslocoPipe,
    MatCardModule,
    MatTooltipModule,
    MatIconModule,
    BasePageComponent,
    TimeFormatPipePipe,
    DatePipe,
  ],
  templateUrl: './confirm.component.html',
  styleUrl: './confirm.component.scss',
})
export class ConfirmComponent implements OnInit {
  SYMBOL = SYMBOL;
  HOURS_BEFORE_EDIT = 6;

  private readonly transloco = inject(TranslocoService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly notification = inject(NotificationService);
  private readonly clientBookingService = inject(ClientBookingService);
  private readonly clientBookingStore = inject(ClientBookingStore);
  private readonly studioStore = inject(StudioStore);
  private readonly studioSettingsService = inject(StudioSettingsService);
  private readonly dialog = inject(MatDialog);

  studio!: Studio;
  studioSettings: StudioSetting[] = [];
  bookingId: string = '';
  booking: any = null;
  selectedServiceCatalogs: ClientServiceCatalog[] = [];

  canCancel = true;
  canEdit = true;
  cancelTooltip = '';
  editTooltip = '';
  showServiceDuration: boolean = false;

  get isBookingOver() {
    const bookingEndTime = bookingTimeStringToZonedDateTime(
      this.booking?.bookingEndTime,
      this.studio?.timezone ?? environment.default_timezone,
    );
    if (!bookingEndTime) return true;
    const now = Temporal.Now.zonedDateTimeISO();
    return Temporal.ZonedDateTime.compare(bookingEndTime, now) < 0;
  }

  get teamMemberName() {
    const result = this.booking?.employee?.relationship?.alias ?? '';
    if (result.length) return result;
    return this.booking?.employee?.name;
  }

  get isCancelled() {
    return this.booking?.status === 'cancel';
  }

  constructor() {
    effect(() => {
      this.selectedServiceCatalogs =
        this.clientBookingStore.currentServiceCatalogs();
    });
  }

  ngOnInit(): void {
    this.route.params.subscribe((params: any) => {
      this.bookingId = params?.id ?? '';
      this.loadBooking();
    });
  }

  async loadBooking() {
    try {
      const result: any[] = await this.clientBookingService.getBookingById(
        this.bookingId,
      );
      if (!result.length) return;
      this.booking = result[0];
      const studio = this.booking.studio;
      if (studio) {
        this.studio = studio;
        this.studioStore.addStudio(studio);
        this.studioStore.setActive(studio.id);
      }
      this.clientBookingStore.updateCurrentServiceCatalogs(
        this.booking.serviceCatalogs,
      );
      this.clientBookingStore.selectEmployee(this.booking.employee);
      this.clientBookingStore.updateBackendBooking(this.booking);

      this.loadStudioSettings();
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  async loadStudioSettings() {
    try {
      if (!this.studio) return;

      this.studioSettings = await this.studioSettingsService.getAllPublic(
        this.studio.id,
      );

      this.applySettings();
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  private applySettings() {
    this.applyHideServiceDuration();
    this.applyBookingEditLimitPolicy();
  }

  private applyHideServiceDuration() {
    try {
      const hideServiceDurationSetting = this.studioSettings.find(
        (e) => e.key === 'hideServiceDuration',
      );
      if (hideServiceDurationSetting?.value) {
        this.showServiceDuration =
          JSON.parse(hideServiceDurationSetting.value) === false;
      }
    } catch { }
  }

  private applyBookingEditLimitPolicy() {
    try {
      const cancellationBeforePolicy = this.studioSettings.find(
        (e) => e.key === 'cancellationBefore',
      );
      if (cancellationBeforePolicy)
        this.HOURS_BEFORE_EDIT = Number.parseInt(
          cancellationBeforePolicy.value,
        );
    } catch (err) {
      console.error(`Error setting cancellation policy ${err}`);
    }

    this.canCancel =
      this.booking.status === 'open' &&
      this.isGreaterThanEditHours(this.booking.bookingTime);
    this.cancelTooltip = this.canCancel
      ? ''
      : this.transloco.translate('Client.ConfirmBooking.CancellationTooltip', {
        num: this.HOURS_BEFORE_EDIT,
      });
    this.canEdit =
      this.isGreaterThanEditHours(this.booking.bookingTime) &&
      this.booking.status === 'open';
    this.editTooltip = this.canEdit
      ? ''
      : this.transloco.translate('Client.ConfirmBooking.RescheduleTooltip', {
        num: this.HOURS_BEFORE_EDIT,
      });
  }

  private isGreaterThanEditHours(givenTimeStr: string) {
    // Parse the given time string to a Date object
    const givenTime = new Date(givenTimeStr);

    // Get the current time
    const currentTime = new Date();

    // Calculate the time difference in milliseconds
    const timeDifference = givenTime.getTime() - currentTime.getTime();

    // Convert hours into milliseconds
    const twentyFourHoursInMilliseconds =
      this.HOURS_BEFORE_EDIT * 60 * 60 * 1000;

    // Check if the time difference is less than hours
    return timeDifference > twentyFourHoursInMilliseconds;
  }

  onEditBooking() {
    if (!this.canEdit) {
      this.notification.show(this.editTooltip);
      return;
    }
    this.router.navigate([`/booking`], {
      queryParams: { action: 'edit' },
    });
  }

  onCancelBooking() {
    if (!this.canCancel) {
      this.notification.show(this.cancelTooltip);
      return;
    }
    const dialog = this.dialog.open(ConfirmationDialogComponent, {
      data: {
        title: 'Client.CancelBooking',
        description: this.transloco.translate(
          'Client.CancelBookingDescription',
          { num: this.HOURS_BEFORE_EDIT },
        ),
      },
    });
    dialog.afterClosed().subscribe((result: boolean) => {
      if (result === true) {
        this.clientBookingService.cancelBooking(this.bookingId).subscribe({
          next: () => {
            globalThis.location.reload();
          },
          error: (err) => {
            this.notification.showHttpErrorResponse(err);
          },
        });
      }
    });
  }

  onGoHome() {
    const studio = this.studioStore.getActive();
    const studioHandle = studio?.handle;
    const studioLink = `/place/${studio?.handle}`;
    if (!studio || !studioHandle?.length) {
      this.notification.showError('An unexpected error has occured');
      return;
    }

    this.clientBookingStore.reset();
    this.router.navigate([studioLink]);
  }
}
