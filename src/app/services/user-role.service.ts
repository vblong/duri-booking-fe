import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { UserRole } from '../models/user-role.model';
@Injectable({ providedIn: 'root' })
export class UserRoleService {
  private readonly http = inject(HttpClient);

  getByUserId(userId: string) {
    return lastValueFrom(this.http.get<UserRole[]>(`user-role/${userId}`));
  }

  create(userId: string, roleId: string) {
    return lastValueFrom(
      this.http.post<UserRole>(`user-role`, { userId, roleId })
    );
  }

  delete(userId: string, roleId: string) {
    return lastValueFrom(this.http.delete(`user-role/${userId}/${roleId}`));
  }
}
