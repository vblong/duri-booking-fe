import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { lastValueFrom, tap } from 'rxjs';
import { StudioSetting } from '../models/studio-settings.model';
import { StudioSettingsStore } from './studio-settings.store';

@Injectable({ providedIn: 'root' })
export class StudioSettingsService {
  private readonly store = inject(StudioSettingsStore);
  private readonly http = inject(HttpClient);

  getAll(studioId: string) {
    return lastValueFrom(
      this.http.get<StudioSetting[]>(`studio/${studioId}/studio-settings`).pipe(
        tap((result: StudioSetting[]) => {
          this.store.setSettings(studioId, result);
        }),
      ),
    );
  }

  getAllPublic(studioId: string) {
    return lastValueFrom(
      this.http
        .get<StudioSetting[]>(`studio/${studioId}/studio-settings/public`)
        .pipe(
          tap((result: StudioSetting[]) => {
            this.store.setSettings(studioId, result);
          }),
        ),
    );
  }

  create(
    settings: { key: string; value: string; isPrivate: boolean }[],
    studioId: string,
  ) {
    return lastValueFrom(
      this.http.post(`studio/${studioId}/studio-settings`, {
        studioId,
        settings,
      }),
    );
  }

  delete(key: string, studioId: string) {
    return lastValueFrom(
      this.http.delete(`studio/${studioId}/studio-settings/${key}`),
    );
  }
}
