import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { Role } from '../models/role.model';

@Injectable({
  providedIn: 'root',
})
export class RoleService {
  private readonly http = inject(HttpClient);

  getAll() {
    return lastValueFrom(this.http.get<Role[]>('role'));
  }

  create(role: Role) {
    return lastValueFrom(this.http.post<Role>('role', role));
  }

  update(role: Role) {
    return lastValueFrom(this.http.put<Role>(`role/${role.id}`, role));
  }

  delete(role: Role) {
    return lastValueFrom(this.http.delete(`role/${role.id}`));
  }
}
