import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom, map } from 'rxjs';
import { ServiceCatalog } from '../models/service-catalog.model';

@Injectable({
  providedIn: 'root',
})
export class ServiceCatalogService {
  private readonly http = inject(HttpClient);

  getAll(studioId: string) {
    return firstValueFrom(
      this.http
        .get<ServiceCatalog[]>(`studio/${studioId}/service-catalogs`)
        .pipe(
          map((sc: ServiceCatalog[]) => {
            const sorted = sc.slice();
            sorted.sort((a, b) => a.sortOrder - b.sortOrder);
            return sorted;
          }),
        ),
    );
  }

  create(payload: {
    name: string;
    image: string;
    studioId: string;
    createdBy: string;
  }) {
    return firstValueFrom(
      this.http.post<any>(
        `studio/${payload.studioId}/service-catalogs`,
        payload,
      ),
    );
  }

  update(payload: ServiceCatalog) {
    return firstValueFrom(
      this.http.put<any>(
        `studio/${payload.studioId}/service-catalogs/${payload.id}`,
        payload,
      ),
    );
  }

  delete(studioId: string, serviceCatalogId: string) {
    return firstValueFrom(
      this.http.delete<any>(
        `studio/${studioId}/service-catalogs/${serviceCatalogId}`,
      ),
    );
  }
}
