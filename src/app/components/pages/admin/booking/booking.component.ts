import { Component, effect, inject, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { AppModule } from '../../../../app.module';
import { BOOKING_STATUS } from '../../../../enum/booking-status.enum';
import { BookingService } from '../../../../services/booking.service';
import { ClientBookingService } from '../../../../services/client-booking.service';
import { NotificationService } from '../../../../services/notification.service';
import { StudioEmployeeStore } from '../../../../services/studio-employee.store';
import { BookingAddComponent } from './booking-add/booking-add.component';
import { BookingCalendarComponent } from './booking-calendar/booking-calendar.component';
import { BookingEditComponent } from './booking-edit/booking-edit.component';
import { Router } from '@angular/router';
import { StudioStore } from '../../../../services/studio.store';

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
  studioEmployeeStore = inject(StudioEmployeeStore);
  clientBookingService = inject(ClientBookingService);
  notification = inject(NotificationService);

  @ViewChild('calendar') calendarComponent!: BookingCalendarComponent;

  bookings: any[] = [];
  employeeId: string = '';

  onEditBooking(id: string) {
    const dialog = this.dialog.open(BookingEditComponent, {
      data: {
        bookingId: id,
        editMode: true,
      },
      width: '80%',
      height: '80%',
    });

    dialog.afterClosed().subscribe((result: any) => {
      this.calendarComponent.reloadBookings();
      if (result?.remove) {
        this.calendarComponent.removeEvents(result?.remove);
      }
    });
  }

  onAddBooking(date: Date) {
    const dialog = this.dialog.open(BookingAddComponent, {
      width: '80vw',
      height: 'auto',
      data: {
        date: date,
        employeeId: this.employeeId,
      },
    });
    dialog
      .afterClosed()
      .subscribe(() => this.calendarComponent.reloadBookings());
  }

  onEmployeeSelected(employeeId: string) {
    this.employeeId = employeeId;
  }
}
