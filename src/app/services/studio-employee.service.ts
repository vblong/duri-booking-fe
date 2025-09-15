import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom, lastValueFrom } from 'rxjs';
import { User } from '../models/user.model';
import { StudioEmployee } from '../models/studio-employee.model';

export interface UserRelationship extends User {
  relationShip: StudioEmployee;
}
@Injectable({
  providedIn: 'root',
})
export class StudioEmployeeService {
  http = inject(HttpClient);

  getByStudioId(id: string) {
    return firstValueFrom(
      this.http.get<UserRelationship[]>(`studio-employee/${id}`)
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

  deleteRelationship(relationshipId: string) {
    return lastValueFrom(this.http.delete(`studio-employee/${relationshipId}`));
  }
}
