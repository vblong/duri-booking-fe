import { inject, Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  MaybeAsync,
  RedirectCommand,
  Resolve,
  RouterStateSnapshot,
} from '@angular/router';
import { Studio } from '../../../../models/studio.model';
import { StudioService } from '../../../../services/studio.service';

@Injectable({ providedIn: 'root' })
export class ClientBookingResolver implements Resolve<any> {
  studioService = inject(StudioService);
  resolve(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): MaybeAsync<Studio | RedirectCommand> {
    console.log('route here is', route);
    const { studioSlug } = route.params;
    return this.studioService.getStudioById(studioSlug);
  }
}
