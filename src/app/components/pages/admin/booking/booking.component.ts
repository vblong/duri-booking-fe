import { Component, inject, OnInit } from '@angular/core';
import { BasePageComponent } from '../../../ui/base-page/base-page.component';
import { AppModule } from '../../../../app.module';
import { BookingService } from '../../../../services/booking.service';
import { NotificationService } from '../../../../services/notification.service';
import { TimeFormatPipePipe } from '../../../../pipes/time-format-pipe.pipe';
import { MatDialog } from '@angular/material/dialog';
import { BookingNotesComponent } from './booking-notes/booking-notes.component';
import {
  BookingWeek,
  WeekCalendarComponent,
} from '../../../ui/week-calendar/week-calendar.component';

@Component({
  selector: 'app-booking',
  imports: [
    AppModule,
    BasePageComponent,
    TimeFormatPipePipe,
    WeekCalendarComponent,
  ],
  templateUrl: './booking.component.html',
  styleUrl: './booking.component.scss',
})
export class BookingComponent {
  dialog = inject(MatDialog);
  bookingService = inject(BookingService);
  notification = inject(NotificationService);
  // currentDate: Date | null = null;
  currentWeek: BookingWeek[] = [];
  weekBadges: string[] = [];
  allBookings: any[] = [];
  bookings: any[] = [];

  loadBookings(from: Date, to: Date) {
    this.bookingService.getBookingByDates(from, to).subscribe(
      (result: any) => {
        this.allBookings = result?.bookings;
        this.setVisibleBookings();
        this.setWeekDayNumOfBookings();
      },
      (err) => {
        this.notification.showHttpErrorResponse(err);
      }
    );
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

  onWeekChanged(event: BookingWeek[]) {
    this.currentWeek = event;
    this.loadBookings(
      this.currentWeek[0].date,
      this.currentWeek[this.currentWeek.length - 1].date
    );
  }

  onDateSelected(event: any) {
    this.currentWeek.forEach((day) => {
      day.selected = day.id === event.id;
      // if (day.selected) this.currentDate = day.date;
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
}
