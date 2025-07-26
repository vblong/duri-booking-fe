import { Component, inject, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { AppModule } from '../../../../app.module';
import { BOOKING_STATUS } from '../../../../enum/booking-status.enum';
import { BookingService } from '../../../../services/booking.service';
import { ClientBookingService } from '../../../../services/client-booking.service';
import { NotificationService } from '../../../../services/notification.service';
import { ConfirmationDialogComponent } from '../../../ui/dialogs/confirmation/confirmation-dialog.component';
import { BookingAddComponent } from './booking-add/booking-add.component';
import { BookingCalendarComponent } from './booking-calendar/booking-calendar.component';
import { BookingEditComponent } from './booking-edit/booking-edit.component';

@Component({
  selector: 'app-booking',
  imports: [AppModule, BookingCalendarComponent],
  templateUrl: './booking.component.html',
  styleUrl: './booking.component.scss',
})
export class BookingComponent {
  BOOKING_STATUS = BOOKING_STATUS;

  dialog = inject(MatDialog);
  bookingService = inject(BookingService);
  clientBookingService = inject(ClientBookingService);
  notification = inject(NotificationService);

  @ViewChild('calendar') calendarComponent!: BookingCalendarComponent;

  bookings: any[] = [];

  onEditBooking(id: string) {
    const dialog = this.dialog.open(BookingEditComponent, {
      data: {
        bookingId: id,
        editMode: true,
      },
      width: '80%',
      height: 'auto',
    });

    dialog.afterClosed().subscribe(() => {
      this.calendarComponent.reloadBookings();
    });
  }

  onViewBooking(id: string) {
    this.dialog.open(BookingEditComponent, {
      data: {
        bookingId: id,
        editMode: false,
      },
      width: '80%',
      height: 'auto',
    });
  }

  onAddBooking(date: Date) {
    const dialog = this.dialog.open(BookingAddComponent, {
      width: '80vw',
      height: 'auto',
      data: {
        date: date,
      },
    });
    dialog
      .afterClosed()
      .subscribe(() => this.calendarComponent.reloadBookings());
  }
}
