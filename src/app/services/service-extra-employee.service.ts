import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { ServiceExtraEmployee } from '../models/service-extra-employee.model';

@Injectable({ providedIn: 'root' })
export class ServiceExtraEmployeeService {
  private readonly http = inject(HttpClient);

  getByStudio(studioId: string) {
    return lastValueFrom(
      this.http.get<ServiceExtraEmployee[]>(
        `studio/${studioId}/service-extra-employee/`,
      ),
    );
  }

  getByStudioEmployee(studioId: string, employeeId: string) {
    return lastValueFrom(
      this.http.get<ServiceExtraEmployee[]>(
        `studio/${studioId}/service-extra-employee/employee/${employeeId}`,
      ),
    );
  }

  create(studioId: string, input: Partial<ServiceExtraEmployee>) {
    return lastValueFrom(
      this.http.post<ServiceExtraEmployee>(
        `studio/${studioId}/service-extra-employee`,
        {
          ...input,
          studioId,
        },
      ),
    );
  }

  update(studioId: string, input: Partial<ServiceExtraEmployee>) {
    return lastValueFrom(
      this.http.put<ServiceExtraEmployee>(
        `studio/${studioId}/service-extra-employee`,
        input,
      ),
    );
  }

  multiUpdate(studioId: string, changedServices: ServiceExtraEmployee[]) {
    return lastValueFrom(
      this.http.post<boolean>(
        `studio/${studioId}/service-extra-employee/multi-update`,
        {
          studioId,
          changedServices,
        },
      ),
    );
  }

  delete(studioId: string, serviceExtraId: string, employeeId: string) {
    return lastValueFrom(
      this.http.delete(
        `studio/${studioId}/service-extra-employee/${serviceExtraId}/${employeeId}`,
      ),
    );
  }
}
