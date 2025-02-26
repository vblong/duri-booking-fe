import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, catchError, map, of, tap } from 'rxjs';
import { NotificationService } from './notification.service';
import { Router } from '@angular/router';
import { Category } from '../models/category.model';
import { CategoryStore } from './category.store';
import {
  Service,
  ServiceCatalog,
  ServiceGroup,
} from '../models/client-service.model';
import { ClientBookingStore } from './client-booking.store';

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

  getById(id: string) {}

  create(data: any) {
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('description', data.description);
    if (data.image) formData.append('image', data.image);
    return this.http.post<Category>('categories', formData).pipe(
      tap((category: Category) => {
        this.categoryStore.add(category);
      })
    );
  }

  update(category: Category, data: any) {
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('description', data.description);
    if (data.image) formData.append('image', data.image);
    return this.http.put<Category>(`categories/${category.id}`, formData).pipe(
      tap((category: Category) => {
        this.categoryStore.update(category);
      })
    );
  }

  delete(category: Category) {
    return this.http.delete(`categories/${category.id}`).pipe(
      tap((_) => {
        this.categoryStore.remove(category);
      })
    );
  }

  getAllClientServicesByStudioId(studioId: string) {
    return this.http
      .post<{ results: ServiceCatalog[] }>(`services/get-by-studio`, {
        studioId,
      })
      .pipe(
        map((result) =>
          result?.results.map((sc: ServiceCatalog) => {
            return {
              ...sc,
              serviceGroups: sc.serviceGroups.map((sg: ServiceGroup) => {
                return {
                  ...sg,
                  services: sg.services.map((s: Service) => {
                    return {
                      ...s,
                      selected: false,
                    };
                  }),
                };
              }),
            };
          })
        ),
        tap((sc: ServiceCatalog[]) =>
          this.clientBookingStore.updateServices(sc)
        )
      );
  }
}
