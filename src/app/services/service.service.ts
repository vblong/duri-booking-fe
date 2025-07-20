import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  BehaviorSubject,
  catchError,
  firstValueFrom,
  map,
  of,
  tap,
} from 'rxjs';
import { NotificationService } from './notification.service';
import { Router } from '@angular/router';
import { Category } from '../models/category.model';
import { CategoryStore } from './category.store';
import { ClientBookingStore } from './client-booking.store';
import {
  ClientService,
  ClientServiceCatalog,
  ClientServiceExtra,
  ClientServiceGroup,
} from '../models/client-service.model';
import { Service } from '../models/service.model';
import { ServiceExtra } from '../models/service-extra.model';

@Injectable({
  providedIn: 'root',
})
export class ServiceService {
  categoryStore = inject(CategoryStore);
  http = inject(HttpClient);
  notification = inject(NotificationService);
  clientBookingStore = inject(ClientBookingStore);
  router = inject(Router);

  getAll() {
    return this.http.get<Category[]>('categories').pipe(
      tap((categories: Category[]) => {
        this.categoryStore.setList(categories);
      })
    );
  }

  getByid(id: string) {
    return firstValueFrom(this.http.get<Service>(`services/${id}`));
  }

  getByServiceGroupId(serviceGroupId: string) {
    return firstValueFrom(
      this.http.get<Service[]>('services', {
        params: { serviceGroupId: serviceGroupId },
      })
    );
  }

  // create(data: any) {
  //   const formData = new FormData();
  //   formData.append('name', data.name);
  //   formData.append('description', data.description);
  //   if (data.image) formData.append('image', data.image);
  //   return this.http.post<Category>('categories', formData).pipe(
  //     tap((category: Category) => {
  //       this.categoryStore.add(category);
  //     })
  //   );
  // }

  create(payload: any) {
    return firstValueFrom(this.http.post<ServiceExtra>(`services`, payload));
  }

  // update(category: Category, data: any) {
  //   const formData = new FormData();
  //   formData.append('name', data.name);
  //   formData.append('description', data.description);
  //   if (data.image) formData.append('image', data.image);
  //   return this.http.put<Category>(`categories/${category.id}`, formData).pipe(
  //     tap((category: Category) => {
  //       this.categoryStore.update(category);
  //     })
  //   );
  // }

  update(service: Service) {
    return firstValueFrom(
      this.http.put<any>(`services/${service.id}`, service)
    );
  }

  // delete(category: Category) {
  //   return this.http.delete(`categories/${category.id}`).pipe(
  //     tap((_) => {
  //       this.categoryStore.remove(category);
  //     })
  //   );
  // }

  delete(serviceId: string) {
    return firstValueFrom(this.http.delete(`services/${serviceId}`));
  }

  changeImage(id: string, payload: FormData) {
    return firstValueFrom(this.http.post<any>(`service-image/${id}`, payload));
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
                  (se: ClientServiceExtra) => ({ ...se, selected: false })
                ),
              })),
            })),
          }))
        ),
        tap((sc: ClientServiceCatalog[]) =>
          this.clientBookingStore.updateServices(sc)
        )
      );
  }
}
