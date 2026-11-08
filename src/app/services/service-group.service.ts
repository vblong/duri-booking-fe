import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom, map } from 'rxjs';
import { ServiceGroup } from '../models/service-group.model';

@Injectable({ providedIn: 'root' })
export class ServiceGroupService {
  http = inject(HttpClient);

  getByServiceCatalogId(studioId: string, id: string) {
    return firstValueFrom(
      this.http
        .get<ServiceGroup[]>(`studio/${studioId}/service-groups`, {
          params: { serviceCatalogId: id },
        })
        .pipe(
          map((sg: ServiceGroup[]) => {
            const sorted = sg.slice();
            sorted.sort((a, b) => a.sortOrder - b.sortOrder);
            return sorted;
          }),
        ),
    );
  }

  getById(studioId: string, id: string) {
    return firstValueFrom(
      this.http.get<ServiceGroup>(`studio/${studioId}/service-groups/${id}`),
    );
  }

  create(studioId: string, payload: FormData) {
    return firstValueFrom(
      this.http.post<any>(`studio/${studioId}/service-groups`, payload),
    );
  }

  update(studioId: string, id: string, payload: any) {
    return firstValueFrom(
      this.http.put<any>(`studio/${studioId}/service-groups/${id}`, payload),
    );
  }

  changeImage(studioId: string, id: string, payload: FormData) {
    return firstValueFrom(
      this.http.put<any>(
        `studio/${studioId}/service-groups/${id}/image`,
        payload,
      ),
    );
  }

  delete(studioId: string, id: string) {
    return firstValueFrom(
      this.http.delete<any>(`studio/${studioId}/service-groups/${id}`),
    );
  }
}
