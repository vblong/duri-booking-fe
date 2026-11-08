import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom, map } from 'rxjs';
import { ServiceExtra } from '../models/service-extra.model';

@Injectable({ providedIn: 'root' })
export class ServiceExtraService {
  private readonly http = inject(HttpClient);

  getServiceExtraByServiceId(studioId: string, serviceId: string) {
    return firstValueFrom(
      this.http
        .get<
          ServiceExtra[]
        >(`studio/${studioId}/service-extra?serviceId=${serviceId}`)
        .pipe(
          map((se: ServiceExtra[]) => {
            const sorted = se.slice();
            sorted.sort((a, b) => a.sortOrder - b.sortOrder);
            return sorted;
          }),
        ),
    );
  }

  create(studioId: string, input: FormData) {
    return firstValueFrom(
      this.http.post<any>(`studio/${studioId}/service-extra`, input),
    );
  }

  update(studioId: string, serviceExtra: ServiceExtra) {
    return firstValueFrom(
      this.http.put<ServiceExtra>(
        `studio/${studioId}/service-extra/${serviceExtra.id}`,
        serviceExtra,
      ),
    );
  }

  delete(studioId: string, id: string) {
    return firstValueFrom(
      this.http.delete(`studio/${studioId}/service-extra/${id}`),
    );
  }
}
