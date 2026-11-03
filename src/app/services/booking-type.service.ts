import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { lastValueFrom, of, tap } from 'rxjs';
import { BookingType } from '../models/booking-type.model';
import { BookingTypeStore } from './booking-type.store';

@Injectable({
  providedIn: 'root',
})
export class BookingTypeService {
  private readonly http = inject(HttpClient);
  private readonly bookingTypeStore = inject(BookingTypeStore);

  public async getByStudioId(studioId: string) {
    const existing = this.bookingTypeStore.getByStudioId(studioId);
    if (existing.length) return lastValueFrom(of(existing));
    return lastValueFrom(
      this.http.get<BookingType[]>(`studio/${studioId}/booking-type`).pipe(
        tap((bookingTypes: BookingType[]) => {
          for (const bookingType of bookingTypes) {
            this.bookingTypeStore.add(bookingType);
          }
        }),
      ),
    );
  }

  public async getById(studioId: string, id: string) {
    const existing = this.bookingTypeStore.getById(id);
    if (existing) return lastValueFrom(of(existing));

    return lastValueFrom(
      this.http.get<BookingType>(`studio/${studioId}/booking-type/${id}`).pipe(
        tap((bookingType: BookingType) => {
          this.bookingTypeStore.add(bookingType);
        }),
      ),
    );
  }

  public async create(studioId: string, payload: { name: string }) {
    return lastValueFrom(
      this.http
        .post<BookingType>(`studio/${studioId}/booking-type`, payload)
        .pipe(
          tap((bookingType: BookingType) => {
            this.bookingTypeStore.add(bookingType);
          }),
        ),
    );
  }

  public async update(bookingType: BookingType) {
    return lastValueFrom(
      this.http
        .put<BookingType>(
          `studio/${bookingType.studioId}/booking-type/${bookingType.id}`,
          bookingType,
        )
        .pipe(
          tap((bookingType: BookingType) =>
            this.bookingTypeStore.update(bookingType),
          ),
        ),
    );
  }

  public async delete(bookingType: BookingType) {
    return lastValueFrom(
      this.http
        .delete(`studio/${bookingType.studioId}/booking-type/${bookingType.id}`)
        .pipe(
          tap(() => {
            this.bookingTypeStore.removeById(bookingType.id);
          }),
        ),
    );
  }
}
