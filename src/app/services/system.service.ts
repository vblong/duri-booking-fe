import { inject, Injectable } from '@angular/core';
import { StudioStore } from './studio.store';
import { BookingTypeStore } from './booking-type.store';
import { CategoryStore } from './category.store';
import { ClientBookingStore } from './client-booking.store';
import { SystemStore } from './system.store';

@Injectable({ providedIn: 'root' })
export class SystemService {
  private readonly studioStore = inject(StudioStore);
  private readonly bookingTypeStore = inject(BookingTypeStore);
  private readonly categoryStore = inject(CategoryStore);
  private readonly clientBookingStore = inject(ClientBookingStore);
  private readonly systemStore = inject(SystemStore);

  stores: any[] = [];
  constructor() {
    this.stores = [
      this.studioStore,
      this.bookingTypeStore,
      this.categoryStore,
      this.clientBookingStore,
      this.systemStore,
    ];
  }

  resetAllStore() {
    for (const store of this.stores) store.reset();
  }
}
