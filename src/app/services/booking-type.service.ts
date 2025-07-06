import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { BookingType } from '../models/booking-type.model';

@Injectable({
  providedIn: 'root',
})
export class BookingTypeService {
  private readonly http = inject(HttpClient);

  public async getByStudioId(studioId: string) {
    return firstValueFrom(
      this.http.get<BookingType[]>(`booking-type/${studioId}`)
    );
  }

  public async create(payload: { name: string }) {
    return firstValueFrom(this.http.post<BookingType>('booking-type', payload));
  }

  public async update(bookingType: BookingType) {
    return firstValueFrom(
      this.http.put<BookingType>(`booking-type/${bookingType.id}`, bookingType)
    );
  }

  public async delete(bookingType: BookingType) {
    return firstValueFrom(this.http.delete(`booking-type/${bookingType.id}`));
  }
}
