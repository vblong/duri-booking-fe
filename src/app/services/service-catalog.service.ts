import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ServiceCatalog } from '../models/service-catalog.model';

@Injectable({
  providedIn: 'root',
})
export class ServiceCatalogService {
  http = inject(HttpClient);

  getAll(studioId: string) {
    return firstValueFrom(
      this.http.get<ServiceCatalog[]>(`service-catalogs`, {
        params: { studioId: studioId },
      })
    );
  }

  create(payload: any) {
    return firstValueFrom(this.http.post<any>('service-catalogs', payload));
  }

  update(payload: ServiceCatalog) {
    return firstValueFrom(
      this.http.put<any>(`service-catalogs/${payload.id}`, payload)
    );
  }

  delete(studioId: string) {
    return firstValueFrom(
      this.http.delete<any>(`service-catalogs/${studioId}`)
    );
  }
}
