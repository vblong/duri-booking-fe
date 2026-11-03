import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom, lastValueFrom, map, tap } from 'rxjs';
import { Category } from '../models/category.model';
import {
  ClientService,
  ClientServiceCatalog,
  ClientServiceExtra,
  ClientServiceGroup,
  ClientServiceV2,
} from '../models/client-service.model';
import { ServiceExtra } from '../models/service-extra.model';
import { Service } from '../models/service.model';
import { CategoryStore } from './category.store';
import { ClientBookingStore } from './client-booking.store';
import { NotificationService } from './notification.service';

@Injectable({
  providedIn: 'root',
})
export class ServiceService {
  private readonly categoryStore = inject(CategoryStore);
  private readonly http = inject(HttpClient);
  private readonly notification = inject(NotificationService);
  private readonly clientBookingStore = inject(ClientBookingStore);
  private readonly router = inject(Router);

  getById(studioId: string, id: string) {
    return firstValueFrom(
      this.http.get<Service>(`studio/${studioId}/services/${id}`),
    );
  }

  getByServiceGroupId(studioId: string, serviceGroupId: string) {
    return firstValueFrom(
      this.http
        .get<Service[]>(`studio/${studioId}/services`, {
          params: { serviceGroupId: serviceGroupId },
        })
        .pipe(
          map((s: Service[]) => {
            const sorted = s.slice();
            sorted.sort((a, b) => a.sortOrder - b.sortOrder);
            return sorted;
          }),
        ),
    );
  }

  create(studioId: string, payload: any) {
    return firstValueFrom(
      this.http.post<ServiceExtra>(`studio/${studioId}/services`, payload),
    );
  }

  update(studioId: string, service: Service) {
    return firstValueFrom(
      this.http.put<any>(`studio/${studioId}/services/${service.id}`, service),
    );
  }

  delete(studioId: string, serviceId: string) {
    return firstValueFrom(
      this.http.delete(`studio/${studioId}/services/${serviceId}`),
    );
  }

  changeImage(studioId: string, id: string, payload: FormData) {
    return firstValueFrom(
      this.http.post<any>(`studio/${studioId}/service-image/${id}`, payload),
    );
  }

  getAllClientServicesByStudioId(studioId: string) {
    return this.http
      .post<{ results: ClientServiceCatalog[] }>(`services/get-by-studio`, {
        studioId,
      })
      .pipe(
        map((result) =>
          result?.results.map((sc: ClientServiceCatalog) => ({
            ...sc,
            serviceGroups: sc.serviceGroups.map((sg: ClientServiceGroup) => ({
              ...sg,
              services: sg.services.map((s: ClientService) => ({
                ...s,
                selected: false,
                serviceExtras: s.serviceExtras?.map(
                  (se: ClientServiceExtra) => ({ ...se, selected: false }),
                ),
              })),
            })),
          })),
        ),
        map((result: ClientServiceCatalog[]) => {
          const sorted = result.slice();
          sorted.sort((a, b) => a.sortOrder - b.sortOrder);
          return sorted;
        }),
        tap((sc: ClientServiceCatalog[]) =>
          this.clientBookingStore.updateAllServiceCatalogs(sc),
        ),
      );
  }

  async getServicesByStudioV2(studioId: string) {
    return lastValueFrom(
      this.http.get<ClientServiceV2[]>(`v2/services/studio/${studioId}`).pipe(
        map((result: ClientServiceV2[]) =>
          result?.map((r: ClientServiceV2) => ({
            ...r,
            serviceCatalogs: r.serviceCatalogs.map(
              (sc: ClientServiceCatalog) => ({
                ...sc,
                serviceGroups: sc.serviceGroups.map(
                  (sg: ClientServiceGroup) => ({
                    ...sg,
                    services: sg.services.map((s: ClientService) => ({
                      ...s,
                      selected: false,
                      serviceExtras: s.serviceExtras?.map(
                        (se: ClientServiceExtra) => ({
                          ...se,
                          selected: false,
                        }),
                      ),
                    })),
                  }),
                ),
              }),
            ),
          })),
        ),
        map((result: ClientServiceV2[]) =>
          result?.map((r: ClientServiceV2) => {
            const sorted = r.serviceCatalogs.slice();
            sorted.sort((a, b) => a.sortOrder - b.sortOrder);
            return { ...r, serviceCatalogs: sorted };
          }),
        ),
        tap((result: ClientServiceV2[]) =>
          this.clientBookingStore.updateServicesV2(result),
        ),
      ),
    );
  }
}
