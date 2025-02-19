import { Component, inject, OnInit } from '@angular/core';
import { BasePageComponent } from '../../../ui/base-page/base-page.component';
import { AppModule } from '../../../../app.module';
import { BookingService } from '../../../../services/booking.service';
import { NotificationService } from '../../../../services/notification.service';
import { TimeFormatPipePipe } from '../../../../pipes/time-format-pipe.pipe';
import { MatDialog } from '@angular/material/dialog';
import { BookingNotesComponent } from './booking-notes/booking-notes.component';

@Component({
  selector: 'app-booking',
  imports: [AppModule, BasePageComponent, TimeFormatPipePipe],
  templateUrl: './booking.component.html',
  styleUrl: './booking.component.scss',
})
export class BookingComponent implements OnInit {
  dialog = inject(MatDialog);
  bookingService = inject(BookingService);
  notification = inject(NotificationService);
  currentDate: Date | null = null;
  currentWeek: {
    id: number;
    day: string;
    date: Date;
    selected: boolean;
    numOfBooking: number;
  }[] = [];
  offset = 0;
  allBookings: any[] = [];
  bookings: any[] = [];

  ngOnInit(): void {
    this.currentDate = new Date();
    this.currentDate.setHours(0, 0, 0, 0);
    this.currentWeek = this.getCurrentWeek(this.offset);
    this.loadBookings(
      this.currentWeek[0].date,
      this.currentWeek[this.currentWeek.length - 1].date
    );
  }

  getCurrentWeek(offset: number): {
    id: number;
    day: string;
    date: Date;
    selected: boolean;
    numOfBooking: number;
  }[] {
    // const weekDays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const weekDays = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const currentDay = today.getDay(); // Sunday = 0, Monday = 1, ...

    // Find the start of the week (assuming Monday as start)
    const startOfWeek = new Date(today);
    startOfWeek.setDate(
      today.getDate() - (currentDay === 0 ? 6 : currentDay - 1) + offset * 7
    );

    // Generate the week's dates
    const theWeek = Array.from({ length: 7 }, (_, i) => {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      date.setHours(0, 0, 0, 0);
      const selected =
        offset === 0 ? date.getTime() === this.currentDate?.getTime() : i === 0;
      if (selected) this.currentDate = date;
      return {
        id: i,
        day: weekDays[date.getDay()],
        date: date,
        selected: selected,
        numOfBooking: 0,
      };
    });

    return theWeek;
  }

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
  }

  onPreviousWeek() {
    this.offset -= 1;
    this.currentWeek = this.getCurrentWeek(this.offset);
    this.loadBookings(
      this.currentWeek[0].date,
      this.currentWeek[this.currentWeek.length - 1].date
    );
  }

  onNextWeek() {
    this.offset += 1;
    this.currentWeek = this.getCurrentWeek(this.offset);
    this.loadBookings(
      this.currentWeek[0].date,
      this.currentWeek[this.currentWeek.length - 1].date
    );
  }

  onDateSelected(date: {
    id: number;
    day: string;
    date: Date;
    selected: boolean;
  }) {
    this.currentWeek.forEach((day) => {
      day.selected = day.id === date.id;
      if (day.selected) this.currentDate = day.date;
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
