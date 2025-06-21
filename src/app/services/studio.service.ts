import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Studio } from '../models/studio.model';
import { map } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class StudioService {
  http = inject(HttpClient);
  getMyStudio() {
    return this.http
      .get<Studio[]>('studio')
      .pipe(map((value: Studio[]) => value[0]));
  }

  update(studio: Studio) {
    return this.http.put<Studio>(`studio/${studio.id}`, { ...studio });
  }
}
