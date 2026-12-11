import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, lastValueFrom, of } from 'rxjs';
import {
  GrantSupportAccessInput,
  ModeratorAccount,
  MySupportAccess,
  StudioSupportAccess,
  SupportAccessUser,
} from '../models/support-access.model';

@Injectable({ providedIn: 'root' })
export class SupportAccessService {
  private readonly http = inject(HttpClient);

  listActive(studioId: string) {
    return lastValueFrom(
      this.http.get<StudioSupportAccess[]>(
        `studio/${studioId}/support-access`,
      ),
    );
  }

  grant(studioId: string, input: GrantSupportAccessInput) {
    return lastValueFrom(
      this.http.post<StudioSupportAccess>(
        `studio/${studioId}/support-access`,
        input,
      ),
    );
  }

  extend(studioId: string, accessId: string, expiresInDays: number) {
    return lastValueFrom(
      this.http.patch<StudioSupportAccess>(
        `studio/${studioId}/support-access/${accessId}`,
        { expiresInDays },
      ),
    );
  }

  revoke(studioId: string, accessId: string) {
    return lastValueFrom(
      this.http.delete(`studio/${studioId}/support-access/${accessId}`),
    );
  }

  /**
   * The moderator's own remaining access to a studio.
   * The backend returns 400 when no active access exists, which is a normal
   * state for every non-support account, so it resolves to `null`.
   */
  getMySupportAccess(studioId: string) {
    return lastValueFrom(
      this.http
        .get<MySupportAccess>(`studio/${studioId}/my-support-access`)
        .pipe(catchError(() => of(null))),
    );
  }

  listModeratorAccounts() {
    return lastValueFrom(
      this.http.get<ModeratorAccount[]>('admin/moderator-accounts'),
    );
  }

  /**
   * Public studio team endpoint. Support memberships are filtered out by the
   * backend, so the returned ids describe regular members only.
   */
  getStudioMembers(studioId: string) {
    return lastValueFrom(
      this.http.get<SupportAccessUser[]>(`studio-employee/${studioId}`),
    );
  }

  addModerator(userId: string) {
    return lastValueFrom(
      this.http.post('admin/moderator-accounts', { userId }),
    );
  }

  removeModerator(userId: string) {
    return lastValueFrom(
      this.http.delete(`admin/moderator-accounts/${userId}`),
    );
  }
}
