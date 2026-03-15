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

  getByStudioEmployee(studioId: string, employeeId: string) {
    return lastValueFrom(
      this.http.get<ServiceEmployee[]>(
        `service-employee/studio/${studioId}/employee/${employeeId}`
      )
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

  update(input: Partial<ServiceEmployee>) {
    return lastValueFrom(this.http.put<ServiceEmployee>(`service-employee`, input))
  }

  multiUpdate(studioId: string, changedServices: ServiceEmployee[]) {
    return lastValueFrom(
      this.http.post<boolean>(`service-employee/multi-update`, {
        studioId,
        changedServices,
      })
    );
  }

  delete(serviceId: string, employeeId: string) {
    return lastValueFrom(
      this.http.delete(`service-employee/${serviceId}/${employeeId}`)
    );
  }
}
