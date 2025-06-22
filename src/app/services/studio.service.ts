import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Studio } from '../models/studio.model';
import { map, tap } from 'rxjs';
import { StudioStore } from './studio.store';

@Injectable({ providedIn: 'root' })
export class StudioService {
  http = inject(HttpClient);
  studioStore = inject(StudioStore);

  getMyStudios() {
    return this.http.get<Studio[]>('studio').pipe(
      tap((studios: Studio[]) => {
        if (studios.length) {
          this.studioStore.updateStudios(studios);
          this.studioStore.updateActive(studios[0].id);
        }
      })
    );
  }

  getFirstStudio() {
    return this.getMyStudios().pipe(map((value: Studio[]) => value[0]));
  }

  update(studio: Studio) {
    return this.http.put<Studio>(`studio/${studio.id}`, { ...studio });
  }
}
