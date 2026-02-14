import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Studio } from '../models/studio.model';
import { firstValueFrom, lastValueFrom, map, tap } from 'rxjs';
import { StudioStore } from './studio.store';
import { User } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class StudioService {
  http = inject(HttpClient);
  studioStore = inject(StudioStore);

  getAll() {
    return lastValueFrom(
      this.http.get<Studio[]>('studio-all').pipe(
        tap((studios: Studio[]) => {
          this.studioStore.setStudios(studios);
        }),
      ),
    );
  }

  getMyStudios() {
    return this.http.get<Studio[]>('studio').pipe(
      tap((studios: Studio[]) => {
        if (studios.length) {
          this.studioStore.setStudios(studios);
          const localStoredActiveStudioId =
            localStorage.getItem('activeStudioId');
          if (localStoredActiveStudioId) {
            if (studios.find((e) => e.id === localStoredActiveStudioId)) {
              this.studioStore.updateActive(localStoredActiveStudioId);
            } else {
              this.studioStore.updateActive(studios[0].id);
            }
          } else {
            localStorage.setItem('activeStudioId', studios[0].id);
            this.studioStore.updateActive(studios[0].id);
          }
        }
      }),
    );
  }

  getFirstStudio() {
    const localStoredActiveStudioId = localStorage.getItem('activeStudioId');
    return this.getMyStudios().pipe(
      map((value: Studio[]) => {
        if (localStoredActiveStudioId) {
          const theStudio = value.find(
            (e) => e.id === localStoredActiveStudioId,
          );
          if (theStudio) return theStudio;
        }
        return value[0];
      }),
    );
  }

  getStudioById(idOrHandle: string) {
    return firstValueFrom(
      this.http.get<Studio>(`studio/${idOrHandle}`).pipe(
        tap((studio: Studio) => {
          this.studioStore.addStudio(studio);
          this.studioStore.setActive(studio.id);
        }),
      ),
    );
  }

  getByHandle(handle: string): Promise<Studio> {
    return firstValueFrom(this.http.get<Studio>(`studio/${handle}`));
  }

  create(input: Partial<Studio>): Promise<Studio> {
    return lastValueFrom(this.http.post<Studio>(`studio`, input));
  }

  update(studio: Studio) {
    return this.http.put<Studio>(`studio/${studio.id}`, { ...studio });
  }

  getEmployees(studio: Studio) {
    return firstValueFrom(
      this.http.get<User[]>(`studio-employee/${studio.id}`),
    );
  }
}
