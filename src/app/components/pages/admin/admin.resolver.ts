import { inject, Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  Resolve,
  Router,
  RouterStateSnapshot,
} from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { Studio } from '../../../models/studio.model';
import { StudioService } from '../../../services/studio.service';
import { StudioStore } from '../../../services/studio.store';

@Injectable({ providedIn: 'root' })
export class AdminResolver implements Resolve<Studio[]> {
  studioService = inject(StudioService);
  studioStore = inject(StudioStore);

  router = inject(Router);
  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): any {
    this.studioStore.reset();
    return this.studioService.getMyStudios().pipe(
      map((studios: Studio[]) => {
        if (studios.length) {
          return studios;
        }
        return this.router.createUrlTree(['/admin/no-studio']);
      }),
      catchError(() => {
        return of(this.router.createUrlTree(['/admin/no-studio']));
      }),
    );
  }
}
