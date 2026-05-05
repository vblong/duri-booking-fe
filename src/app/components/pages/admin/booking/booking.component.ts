import { Component, inject, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { BookingAddComponent } from './booking-add/booking-add.component';
import { BookingCalendarComponent } from './booking-calendar/booking-calendar.component';
import { BookingEditComponent } from './booking-edit/booking-edit.component';

@Component({
  selector: 'app-booking',
  imports: [BookingCalendarComponent],
  templateUrl: './booking.component.html',
  styleUrl: './booking.component.scss',
})
export class BookingComponent {
  private readonly dialog = inject(MatDialog);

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
