import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom, lastValueFrom, tap } from 'rxjs';
import { User } from '../models/user.model';
import {
  StudioEmployee,
  StudioEmployeeRole,
} from '../models/studio-employee.model';
import { StudioEmployeeStore } from './studio-employee.store';

export interface UserRelationship extends User {
  relationShip: StudioEmployee;
}
@Injectable({
  providedIn: 'root',
})
export class StudioEmployeeService {
  private readonly http = inject(HttpClient);
  private readonly studioEmployeeStore = inject(StudioEmployeeStore);

  getByStudioId(id: string) {
    return firstValueFrom(
      this.http
        .get<UserRelationship[]>(`studio-employee/${id}`)
        .pipe(
          tap((ur: UserRelationship[]) =>
            this.studioEmployeeStore.setEmployees(ur)
          )
        )
    );
  }

  addEmployee(studioId: string, employeeId: string) {
    return lastValueFrom(
      this.http.post<StudioEmployee>('studio-employee', {
        studioId,
        employeeId,
      })
    );
  }

  update(studioId: string, employeeId: string, role: StudioEmployeeRole) {
    return lastValueFrom(
      this.http.put<UserRelationship>('studio-employee', {
        studioId,
        employeeId,
        role,
      })
    );
  }

  removeEmployee(studioId: string, employeeId: string) {
    return lastValueFrom(
      this.http.post<boolean>('studio-employee/remove', {
        studioId: studioId,
        employeeId: employeeId,
      })
    );
  }

  deleteRelationship(relationshipId: string) {
    return lastValueFrom(this.http.delete(`studio-employee/${relationshipId}`));
  }
}
