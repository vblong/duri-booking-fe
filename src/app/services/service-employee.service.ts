import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { ServiceEmployee } from '../models/service-employee.model';

@Injectable({ providedIn: 'root' })
export class ServiceEmployeeService {
  private readonly http = inject(HttpClient);

  getByStudio(studioId: string) {
    return lastValueFrom(
      this.http.get<ServiceEmployee[]>(`service-employee/studio/${studioId}`)
    );
  }

  create(studioId: string, input: Partial<ServiceEmployee>) {
    return lastValueFrom(
      this.http.post<ServiceEmployee>(`service-employee`, {
        ...input,
        studioId,
      })
    );
  }

  delete(serviceId: string, employeeId: string) {
    return lastValueFrom(
      this.http.delete(`service-employee/${serviceId}/${employeeId}`)
    );
  }
}
