import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { ServiceEmployee } from '../models/service-employee.model';

@Injectable({ providedIn: 'root' })
export class ServiceEmployeeService {
  private readonly http = inject(HttpClient);

  getByStudio(studioId: string) {
    return lastValueFrom(
      this.http.get<ServiceEmployee[]>(`studio/${studioId}/service-employee`),
    );
  }

  getByStudioEmployee(studioId: string, employeeId: string) {
    return lastValueFrom(
      this.http.get<ServiceEmployee[]>(
        `studio/${studioId}/service-employee/employee/${employeeId}`,
      ),
    );
  }

  create(studioId: string, input: Partial<ServiceEmployee>) {
    return lastValueFrom(
      this.http.post<ServiceEmployee>(`studio/${studioId}/service-employee`, {
        ...input,
        studioId,
      }),
    );
  }

  update(studioId: string, input: Partial<ServiceEmployee>) {
    return lastValueFrom(
      this.http.put<ServiceEmployee>(
        `studio/${studioId}/service-employee`,
        input,
      ),
    );
  }

  multiUpdate(studioId: string, changedServices: ServiceEmployee[]) {
    return lastValueFrom(
      this.http.post<boolean>(
        `studio/${studioId}/service-employee/multi-update`,
        {
          studioId,
          changedServices,
        },
      ),
    );
  }

  delete(studioId: string, serviceId: string, employeeId: string) {
    return lastValueFrom(
      this.http.delete(
        `studio/${studioId}/service-employee/${serviceId}/${employeeId}`,
      ),
    );
  }
}
