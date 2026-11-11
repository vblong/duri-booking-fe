import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom, lastValueFrom, map } from 'rxjs';
import { Booking } from '../models/booking.model';

@Injectable({
  providedIn: 'root',
})
export class BookingService {
  http = inject(HttpClient);

  getMyBookings(
    pageIndex: number = 1,
    pageSize: number = 10,
    sortBy: string = 'createdAt',
    sortOrder: string = 'desc',
  ): Promise<Booking[]> {
    const params = new HttpParams()
      .set('pageIndex', pageIndex)
      .set('pageSize', pageSize)
      .set('sortBy', sortBy)
      .set('sortOrder', sortOrder);
    return lastValueFrom(this.http.get<Booking[]>('booking/my', { params }));
  }

  getBookingByDate(date: Date) {
    return this.http.post('getBookingByDate', {
      date: date.toISOString().split('T')[0],
    });
  }

  // TODO Deprecated, now we only use getBookingByDateStr below
  getBookingByDates(
    from: Date,
    to: Date,
    employeeId: string,
    studioId: string,
  ) {
    return lastValueFrom(
      this.http
        .post<any>(`studio/${studioId}/getBookingByDates`, {
          from: this.formatDate(from),
          to: this.formatDate(to),
          employeeId,
          studioId,
        })
        .pipe(map((result) => result.bookings)),
    );
  }

  getBookingByDateStr(
    from: string,
    to: string,
    employeeId: string,
    studioId: string,
  ) {
    return lastValueFrom(
      this.http
        .post<any>(`studio/${studioId}/getBookingByDates`, {
          from,
          to,
          employeeId,
          studioId,
        })
        .pipe(map((result) => result.bookings)),
    );
  }

  getBookingById(id: string) {
    return this.http.post<any[]>('getBookingById', {
      bookingId: id,
    });
  }

  formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Ensure 2 digits
    const day = String(date.getDate()).padStart(2, '0'); // Ensure 2 digits
    return `${year}-${month}-${day}`;
  }

  create(studioId: string, input: any, defaultBookingType: boolean) {
    const url = defaultBookingType
      ? `v2/studio/${studioId}/booking`
      : `v2/studio/${studioId}/booking/other`;
    return firstValueFrom(this.http.post(url, input));
  }

  getByCustomerId(
    studioId: string,
    customerId: number,
    pageIndex: number,
    pageSize: number,
    deep: boolean = false,
  ) {
    const filters = { status: 'open' };
    return lastValueFrom(
      this.http.get<{ data: Booking[]; meta: any }>(
        `studio/${studioId}/booking/customer/${customerId}?pageIndex=${pageIndex}&pageSize=${pageSize}&deep=${deep}&status=${filters.status}`,
      ),
    );
  }
}
