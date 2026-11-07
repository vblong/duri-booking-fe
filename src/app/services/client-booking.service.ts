import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { lastValueFrom, map, Observable } from 'rxjs';
import { formatDate } from '../helper/datetime.helper';

export interface AvailableTimeslotsResponseObject {
  employeeId: string;
  availableSlots: string[];
  numOfBookings: number;
}
@Injectable({
  providedIn: 'root',
})
export class ClientBookingService {
  private readonly http = inject(HttpClient);
  private readonly translocoService = inject(TranslocoService);

  getAvailableTimeSlot(
    studioId: string,
    serviceIds: string[],
    date: Date,
    excludeBookingIds: string[],
    employeeId: string,
    employeeIds: string[],
  ): Observable<AvailableTimeslotsResponseObject[]> {
    return this.http.post<AvailableTimeslotsResponseObject[]>(
      'available-timeslots',
      {
        serviceIds: serviceIds,
        studioId: studioId,
        date: formatDate(date, 'yyyy-MM-dd'),
        excludeBookingIds: excludeBookingIds,
        employeeId: employeeId,
        employeeIds: employeeIds,
      },
    );
  }

  // filter on the frontend for now, we'll need to do it on be later

  makeBooking(
    name: string,
    email: string,
    phone: string,
    notes: string,
    bookingTime: Date,
    serviceIds: string[],
    bookingTypeId: string,
    employeeId: string,
    dynamicEmployee: boolean,
    agree_newsletter: boolean = false,
  ) {
    const yyyy = bookingTime.getFullYear();
    const MM = String(bookingTime.getMonth() + 1).padStart(2, '0'); // Months are 0-based
    const dd = String(bookingTime.getDate()).padStart(2, '0');
    const hh = String(bookingTime.getUTCHours()).padStart(2, '0');
    const mm = String(bookingTime.getUTCMinutes()).padStart(2, '0');

    const bookingTimeStr = `${yyyy}-${MM}-${dd} ${hh}:${mm}`;
    const payload = {
      name: name,
      email: email,
      phone: phone,
      notes: notes,
      bookingTime: bookingTimeStr,
      customerId: null,
      serviceIds: serviceIds,
      employeeId: employeeId,
      bookingTypeId: bookingTypeId,
      dynamicEmployee: dynamicEmployee,
      language: this.translocoService.getActiveLang(),
      agree_newsletter,
    };
    return this.http.post('make-booking', payload);
  }

  getBookingById(bookingId: string) {
    return lastValueFrom(this.http.post<any>('getBookingById', { bookingId }));
  }

  cancelBooking(bookingId: string, sendNotification: boolean = true) {
    return this.http.delete<any>(
      `booking-cancle/${bookingId}?sendNotification=${sendNotification}`,
    );
  }

  editBookingTime(bookingId: string, bookingTime: string, employeeId: string) {
    return this.http.post<any>(`booking-edit/${bookingId}`, {
      bookingTime,
      employeeId,
    });
  }

  editBookingNotes(studioId: string, id: string, input: any) {
    return lastValueFrom(
      this.http.put<any>(`studio/${studioId}/booking/${id}/note`, input),
    );
  }

  editBookingTimeAdmin(studioId: string, id: string, input: any) {
    return lastValueFrom(
      this.http.put<any>(`studio/${studioId}/booking/${id}`, input),
    );
  }

  changeTeamMember(
    studioId: string,
    bookingId: string,
    employeeId: string,
    sendNotification: boolean,
  ) {
    return lastValueFrom(
      this.http.put<any>(`studio/${studioId}/booking/${bookingId}/employee/${employeeId}`, {
        sendNotification,
      }),
    );
  }
}
