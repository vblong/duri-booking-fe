import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom, lastValueFrom, map } from 'rxjs';
import { BookingType } from '../models/booking-type.model';

@Injectable({
  providedIn: 'root',
})
export class BookingService {
  http = inject(HttpClient);

  getBookingByDate(date: Date) {
    return this.http.post('getBookingByDate', {
      date: date.toISOString().split('T')[0],
    });
  }

  getBookingTypes(studioId: string) {
    return firstValueFrom(
      this.http.get<BookingType[]>(`booking-type/${studioId}`)
    );
  }

  getBookingByDates(from: Date, to: Date) {
    return lastValueFrom(
      this.http
        .post<any>('getBookingByDates', {
          from: this.formatDate(from),
          to: this.formatDate(to),
        })
        .pipe(map((result) => result.bookings))
    );
  }

  getBookingByDateStr(from: string, to: string) {
    return lastValueFrom(
      this.http
        .post<any>('getBookingByDates', { from, to })
        .pipe(map((result) => result.bookings))
    );
  }

  getBookingById(id: string) {
    return this.http.post('getBookingById', {
      bookingId: id,
    });
  }

  formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Ensure 2 digits
    const day = String(date.getDate()).padStart(2, '0'); // Ensure 2 digits
    return `${year}-${month}-${day}`;
  }

  create(input: any) {
    return firstValueFrom(this.http.post(`make-booking-admin`, input));
  }
}
