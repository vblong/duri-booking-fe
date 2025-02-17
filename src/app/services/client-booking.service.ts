import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ClientBookingService {
  http = inject(HttpClient);
  getAvailableTimeSlot(serviceIds: string[], date: Date) {
    return this.http.post<{ availableSlots: string[] }>('available-timeslots', {
      serviceIds: serviceIds,
      date: date.toLocaleDateString('en-CA'),
    });
  }

  makeBooking(
    name: string,
    email: string,
    phone: string,
    notes: string,
    bookingTime: Date,
    serviceIds: string[],
    employeeId: string = '40eb04e9-e6d2-11ef-8707-d85ed3fa0ec1'
  ) {
    return this.http.post('make-booking', {
      name: name,
      email: email,
      phone: phone,
      notes: notes,
      bookingTime: bookingTime,
      customerId: null,
      serviceIds: serviceIds,
      employeeId,
    });
  }

  getBookingById(bookingId: string) {
    return this.http.post<any>('getBookingById', { bookingId });
  }

  cancelBooking(bookingId: string) {
    return this.http.delete<any>(`booking-cancle/${bookingId}`);
  }

  editBookingTime(bookingId: string, bookingTime: string) {
    return this.http.post<any>(`booking-edit/${bookingId}`, { bookingTime });
  }
}
