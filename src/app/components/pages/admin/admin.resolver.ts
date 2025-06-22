import { inject, Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  MaybeAsync,
  RedirectCommand,
  Resolve,
  RouterStateSnapshot,
} from '@angular/router';
import { Studio } from '../../../models/studio.model';
import { StudioService } from '../../../services/studio.service';

@Injectable({ providedIn: 'root' })
export class AdminResolver implements Resolve<Studio[]> {
  studioService = inject(StudioService);

  resolve(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): MaybeAsync<Studio[] | RedirectCommand> {
    return this.studioService.getMyStudios();
  }
}
