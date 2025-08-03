import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom, map } from 'rxjs';
import { ServiceExtra } from '../models/service-extra.model';

@Injectable({ providedIn: 'root' })
export class ServiceExtraService {
  http = inject(HttpClient);

  getServiceExtraByServiceId(serviceId: string) {
    return firstValueFrom(
      this.http
        .get<ServiceExtra[]>(`service-extra?serviceId=${serviceId}`)
        .pipe(
          map((se: ServiceExtra[]) => {
            const sorted = se.slice();
            sorted.sort((a, b) => a.sortOrder - b.sortOrder);
            return sorted;
          })
        )
    );
  }

  create(input: FormData) {
    return firstValueFrom(this.http.post<any>(`service-extra`, input));
  }

  update(serviceExtra: ServiceExtra) {
    return firstValueFrom(
      this.http.put<ServiceExtra>(
        `service-extra/${serviceExtra.id}`,
        serviceExtra
      )
    );
  }

  delete(id: string) {
    return firstValueFrom(this.http.delete(`service-extra/${id}`));
  }
}
