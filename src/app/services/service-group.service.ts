import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom, map } from 'rxjs';
import { ServiceGroup } from '../models/service-group.model';

@Injectable({ providedIn: 'root' })
export class ServiceGroupService {
  http = inject(HttpClient);

  getByServiceCatalogId(id: string) {
    return firstValueFrom(
      this.http
        .get<ServiceGroup[]>(`service-groups`, {
          params: { serviceCatalogId: id },
        })
        .pipe(
          map((sg: ServiceGroup[]) => {
            const sorted = sg.slice();
            sorted.sort((a, b) => a.sortOrder - b.sortOrder);
            return sorted;
          })
        )
    );
  }

  getById(id: string) {
    return firstValueFrom(this.http.get<ServiceGroup>(`service-groups/${id}`));
  }

  create(payload: FormData) {
    return firstValueFrom(this.http.post<any>('service-groups', payload));
  }

  update(id: string, payload: any) {
    return firstValueFrom(this.http.put<any>(`service-groups/${id}`, payload));
  }

  changeImage(id: string, payload: FormData) {
    return firstValueFrom(
      this.http.post<any>(`service-groups-image/${id}`, payload)
    );
  }

  delete(id: string) {
    return firstValueFrom(this.http.delete<any>(`service-groups/${id}`));
  }
}
