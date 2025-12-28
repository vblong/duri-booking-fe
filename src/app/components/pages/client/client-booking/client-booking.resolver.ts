import { inject, Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  Resolve,
  RouterStateSnapshot,
} from '@angular/router';
import { Studio } from '../../../../models/studio.model';
import { StudioService } from '../../../../services/studio.service';
import { BookingService } from '../../../../services/booking.service';
import { lastValueFrom } from 'rxjs';
import { StudioStore } from '../../../../services/studio.store';

@Injectable({ providedIn: 'root' })
export class ClientBookingResolver implements Resolve<any> {
  studioService = inject(StudioService);
  studioStore = inject(StudioStore);
  bookingService = inject(BookingService);

  async resolve(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Promise<Studio | null> {
    // Try to load studio by resolving from booking id if prodived
    try {
      const { id } = route.params;
      if (id?.length) {
        const bookings: any[] = await lastValueFrom(
          this.bookingService.getBookingById(id)
        );
        if (bookings.length) {
          const studio = bookings[0]?.studio;
          return studio as Studio;
        }
      }
    } catch (e: any) {
      console.error(e);
    }

    // Try to get it from the store
    try {
      const studio = this.studioStore.getActive();
      if (studio) return studio;
    } catch (e) {
      console.error(e);
    }

    // Load studio by resolving from studioSlug
    try {
      const { studioSlug } = route.params;
      const studio = await this.studioService.getStudioById(studioSlug);
      return studio;
    } catch (e: any) {
      console.error(e);
    }
    return null;
  }
}
