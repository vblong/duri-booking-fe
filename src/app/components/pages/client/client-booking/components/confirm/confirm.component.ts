import { DatePipe } from '@angular/common';
import { Component, effect, inject, LOCALE_ID, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { AppModule } from '../../../../../../app.module';
import { SYMBOL } from '../../../../../../enum/symbol.enum';
import { ClientServiceCatalog } from '../../../../../../models/client-service.model';
import { TimeFormatPipePipe } from '../../../../../../pipes/time-format-pipe.pipe';
import { ClientBookingService } from '../../../../../../services/client-booking.service';
import { ClientBookingStore } from '../../../../../../services/client-booking.store';
import { NotificationService } from '../../../../../../services/notification.service';
import { BasePageComponent } from '../../../../../ui/base-page/base-page.component';
import { ConfirmationDialogComponent } from '../../../../../ui/dialogs/confirmation/confirmation-dialog.component';

@Component({
  selector: 'app-confirm',
  imports: [AppModule, BasePageComponent, TimeFormatPipePipe, DatePipe],
  templateUrl: './confirm.component.html',
  styleUrl: './confirm.component.scss',
})
export class ConfirmComponent implements OnInit {
  SYMBOL = SYMBOL;

  route = inject(ActivatedRoute);
  router = inject(Router);
  notification = inject(NotificationService);
  clientBookingService = inject(ClientBookingService);
  clientBookingStore = inject(ClientBookingStore);
  dialog = inject(MatDialog);

  bookingId: string = '';
  booking: any = null;
  selectedServiceCatalogs: ClientServiceCatalog[] = [];

  canCancel = true;
  canEdit = true;
  cancelTooltip = '';
  editTooltip = '';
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
        this.bookingId
      );
      if (!result.length) return;
      this.booking = result[0];
      this.clientBookingStore.updateCurrentServiceCatalogs(
        this.booking.serviceCatalogs
      );
      this.clientBookingStore.selectEmployee(this.booking.employee);
      this.clientBookingStore.updateBackendBooking(this.booking);
      this.canCancel =
        this.booking.status === 'open' &&
        this.isGreaterThan24Hours(this.booking.bookingTime);
      this.cancelTooltip = this.canCancel
        ? ''
        : 'Cancellation is only possible 24 hours before your appoinment';
      this.canEdit =
        this.isGreaterThan24Hours(this.booking.bookingTime) &&
        this.booking.status === 'open';
      this.editTooltip = this.canEdit
        ? ''
        : 'Reschedule is only possible 24 hours before your appointment';
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  private isGreaterThan24Hours(givenTimeStr: string) {
    // Parse the given time string to a Date object
    const givenTime = new Date(givenTimeStr);

    // Get the current time
    const currentTime = new Date();

    // Calculate the time difference in milliseconds
    const timeDifference = givenTime.getTime() - currentTime.getTime();

    // Convert 24 hours into milliseconds
    const twentyFourHoursInMilliseconds = 24 * 60 * 60 * 1000;

    // Check if the time difference is less than 24 hours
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
        title: 'Cancel booking',
        description:
          'You can cancel your booking up to 24 hours before your appointment. Do you really want to cancel?',
      },
    });
    dialog.afterClosed().subscribe((result) => {
      if (result === true) {
        this.clientBookingService.cancelBooking(this.bookingId).subscribe(
          (result) => {
            this.notification.show('Booking cancelled');
            setTimeout(() => {
              this.router.navigate(['/']);
            }, 3000);
          },
          (err) => {
            this.notification.showHttpErrorResponse(err);
          }
        );
      }
    });
  }

  onGoHome() {
    this.clientBookingStore.reset();
    this.router.navigate(['/']);
  }
}
