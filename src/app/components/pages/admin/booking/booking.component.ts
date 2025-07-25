import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { AppModule } from '../../../../app.module';
import { BOOKING_STATUS } from '../../../../enum/booking-status.enum';
import { TimeFormatPipePipe } from '../../../../pipes/time-format-pipe.pipe';
import { BookingService } from '../../../../services/booking.service';
import { ClientBookingService } from '../../../../services/client-booking.service';
import { NotificationService } from '../../../../services/notification.service';
import { ConfirmationDialogComponent } from '../../../ui/dialogs/confirmation/confirmation-dialog.component';
import {
  BookingWeek,
  WeekCalendarComponent,
} from '../../../ui/week-calendar/week-calendar.component';
import { BookingEditComponent } from './booking-edit/booking-edit.component';
import { BookingNotesComponent } from './booking-notes/booking-notes.component';
import { BookingAddComponent } from './booking-add/booking-add.component';
import { BookingCalendarComponent } from './booking-calendar/booking-calendar.component';

@Component({
  selector: 'app-booking',
  imports: [
    AppModule,
    TimeFormatPipePipe,
    WeekCalendarComponent,
    BookingCalendarComponent,
  ],
  templateUrl: './booking.component.html',
  styleUrl: './booking.component.scss',
})
export class BookingComponent implements OnInit {
  BOOKING_STATUS = BOOKING_STATUS;

  dialog = inject(MatDialog);
  bookingService = inject(BookingService);
  clientBookingService = inject(ClientBookingService);
  notification = inject(NotificationService);

  @ViewChild('calendar') calendarComponent!: BookingCalendarComponent;

  // currentDate: Date | null = null;
  currentWeek: BookingWeek[] = [];
  weekBadges: string[] = [];
  allBookings: any[] = [];
  bookings: any[] = [];
  bookingsWithGaps: any[] = [];

  public ngOnInit(): void {
    return;
  }

  loadBookings(from: Date, to: Date) {
    console.log('DEPRECATED');
    // this.bookingService.getBookingByDates(from, to).subscribe(
    //   (result: any) => {
    //     this.allBookings = result?.bookings;
    //     this.setVisibleBookings();
    //     this.setWeekDayNumOfBookings();
    //   },
    //   (err) => {
    //     this.notification.showHttpErrorResponse(err);
    //   }
    // );
  }

  setVisibleBookings() {
    const selectedDay = this.currentWeek.find((weekdate) => weekdate.selected);
    this.bookings = this.allBookings
      .filter((booking) => {
        return (
          new Date(booking.bookingTime).toDateString() ===
          selectedDay?.date.toDateString()
        );
      })
      .map((booking) => {
        let totalPrice = 0;
        booking?.serviceCatalogs?.forEach((serviceCatalog: any) => {
          serviceCatalog?.serviceGroups.forEach((serviceGroup: any) => {
            totalPrice += serviceGroup.services.reduce(
              (acc: number, curr: any) => acc + curr.price,
              0
            );
          });
        });
        return {
          ...booking,
          totalPrice,
        };
      })
      .sort((a: any, b: any) =>
        new Date(a?.bookingTime) > new Date(b?.bookingTime) ? 1 : -1
      );
    this.bookings = this.findEmptyIntervals(this.bookings);
  }

  findEmptyIntervals(bookings: any[]) {
    let allBookingsAndGaps: any[] = [];

    if (bookings.length === 0) {
      // If no bookings, return a single gap from 10:00 to 17:00
      const referenceDate = '2025-02-23'; // You can use any reference date
      const dayStart = this.parseLocalDateTime(referenceDate + ' 10:00:00');
      const dayEnd = this.parseLocalDateTime(referenceDate + ' 17:00:00');

      allBookingsAndGaps.push({
        start: this.formatDateTime(dayStart),
        end: this.formatDateTime(dayEnd),
        bookingDurationInMinutes:
          (dayEnd.getTime() - dayStart.getTime()) / 60000,
        gap: true,
      });
      return allBookingsAndGaps;
    }

    // Define the working hours in LOCAL time
    const referenceDate = bookings[0].bookingTime.split(' ')[0]; // Get date part only
    const dayStart = this.parseLocalDateTime(referenceDate + ' 10:00:00'); // 10:00
    const dayEnd = this.parseLocalDateTime(referenceDate + ' 17:00:00'); // 17:00

    // Ensure bookings are sorted
    bookings.sort(
      (a, b) =>
        this.parseLocalDateTime(a.bookingTime).getTime() -
        this.parseLocalDateTime(b.bookingTime).getTime()
    );

    // Insert the gap before the first booking (if applicable)
    const firstBookingStart = this.parseLocalDateTime(bookings[0].bookingTime);
    if (dayStart < firstBookingStart) {
      allBookingsAndGaps.push({
        start: this.formatDateTime(dayStart),
        end: this.formatDateTime(firstBookingStart),
        bookingDurationInMinutes:
          (firstBookingStart.getTime() - dayStart.getTime()) / 60000,
        gap: true,
      });
    }

    // Loop through bookings to find gaps in between
    for (let i = 0; i < bookings.length; i++) {
      const currentStart = this.parseLocalDateTime(bookings[i].bookingTime);
      const currentEnd = new Date(
        currentStart.getTime() + bookings[i].bookingDurationInMinutes * 60000
      );

      // Add current booking
      allBookingsAndGaps.push({
        ...bookings[i],
        // start: this.formatDateTime(currentStart),
        // end: this.formatDateTime(currentEnd),
        // bookingDurationInMinutes: bookings[i].bookingDurationInMinutes,
        gap: false,
      });

      // Check for gaps between bookings
      if (i < bookings.length - 1) {
        const nextStart = this.parseLocalDateTime(bookings[i + 1].bookingTime);
        if (currentEnd < nextStart) {
          allBookingsAndGaps.push({
            start: this.formatDateTime(currentEnd),
            end: this.formatDateTime(nextStart),
            bookingDurationInMinutes:
              (nextStart.getTime() - currentEnd.getTime()) / 60000,
            gap: true,
          });
        }
      }

      // Add gap after the last booking (if applicable)
      if (i === bookings.length - 1) {
        const lastBookingEnd = currentEnd;
        if (lastBookingEnd < dayEnd) {
          allBookingsAndGaps.push({
            start: this.formatDateTime(lastBookingEnd),
            end: this.formatDateTime(dayEnd),
            bookingDurationInMinutes:
              (dayEnd.getTime() - lastBookingEnd.getTime()) / 60000,
            gap: true,
          });
        }
      }
    }

    return allBookingsAndGaps;
  }

  parseLocalDateTime(dateTimeStr: string): Date {
    const [datePart, timePart] = dateTimeStr.split(' ');
    const [year, month, day] = datePart.split('-').map(Number);
    const [hours, minutes, seconds] = timePart.split(':').map(Number);
    const res = new Date(year, month - 1, day, hours, minutes, seconds);
    return res;
  }

  // Helper function to format date correctly
  formatDateTime(date: Date): string {
    // Manually extract parts
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const seconds = date.getSeconds().toString().padStart(2, '0');

    // Format as "YYYY-MM-DD HH:mm:ss"
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  }

  setWeekDayNumOfBookings() {
    const bookingsAsDate = this.allBookings.map((e) => new Date(e.bookingTime));
    const bookingCount: { [key: string]: number } = {};
    bookingsAsDate.forEach((s: Date) => {
      const asStr = s.toDateString();
      if (asStr in bookingCount === false) {
        bookingCount[asStr] = 1;
      } else {
        bookingCount[asStr] += 1;
      }
    });
    this.currentWeek = this.currentWeek.map((weekday) => {
      return {
        ...weekday,
        numOfBooking: bookingCount[weekday.date.toDateString()],
      };
    });
    this.weekBadges = this.currentWeek.map((e) => `${e?.numOfBooking ?? ''}`);
  }

  reloadBooking() {
    this.loadBookings(
      this.currentWeek[0].date,
      this.currentWeek[this.currentWeek.length - 1].date
    );
  }

  onWeekChanged(event: BookingWeek[]) {
    this.currentWeek = event;
    this.reloadBooking();
  }

  onDateSelected(event: any) {
    this.currentWeek.forEach((day) => {
      day.selected = day.id === event.id;
    });
    this.setVisibleBookings();
  }

  onOpenNote(event: any, booking: any) {
    event.stopPropagation();
    this.dialog.open(BookingNotesComponent, {
      data: {
        booking: booking,
      },
    });
  }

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
      this.reloadBooking();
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

  onCancelBooking(id: string) {
    const dialog = this.dialog.open(ConfirmationDialogComponent, {
      data: {
        title: 'Cancel booking',
        description: 'Are you sure you want to cancel this booking?',
      },
    });
    dialog.afterClosed().subscribe((result: boolean) => {
      if (result)
        this.clientBookingService.cancelBooking(id).subscribe(() => {
          this.notification.showSaved();
          this.reloadBooking();
        });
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
