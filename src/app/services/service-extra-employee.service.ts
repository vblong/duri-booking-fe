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
        `service-extra-employee/studio/${studioId}`
      )
    );
  }

  getByStudioEmployee(studioId: string, employeeId: string) {
    return lastValueFrom(
      this.http.get<ServiceExtraEmployee[]>(
        `service-extra-employee/studio/${studioId}/employee/${employeeId}`
      )
    );
  }

  create(studioId: string, input: Partial<ServiceExtraEmployee>) {
    return lastValueFrom(
      this.http.post<ServiceExtraEmployee>(`service-extra-employee`, {
        ...input,
        studioId,
      })
    );
  }

  update(input: Partial<ServiceExtraEmployee>) {
    return lastValueFrom(this.http.put<ServiceExtraEmployee>(`service-extra-employee`, input))
  }

  multiUpdate(studioId: string, changedServices: ServiceExtraEmployee[]) {
    return lastValueFrom(
      this.http.post<boolean>(`service-extra-employee/multi-update`, {
        studioId,
        changedServices,
      })
    );
  }

  delete(serviceExtraId: string, employeeId: string) {
    return lastValueFrom(
      this.http.delete(`service-extra-employee/${serviceExtraId}/${employeeId}`)
    );
  }
}
