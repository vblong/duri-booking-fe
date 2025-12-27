import { inject, Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  Resolve,
  RouterStateSnapshot,
} from '@angular/router';
import { Studio } from '../../../../models/studio.model';
import { StudioService } from '../../../../services/studio.service';

@Injectable({ providedIn: 'root' })
export class ClientBookingResolver implements Resolve<any> {
  studioService = inject(StudioService);
  async resolve(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Promise<Studio | null> {
    try {
      const { studioSlug } = route.params;
      return await this.studioService.getStudioById(studioSlug);
    } catch (e: any) {
      console.error(e);
      return null;
    }
  }
}
