import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { ServiceResource } from '../models/service-resource.model';

@Injectable({ providedIn: 'root' })
export class ServiceResourceService {
    private readonly http = inject(HttpClient);

    getByStudioService(studioId: string, serviceId: string) {
        return lastValueFrom(
            this.http.get<ServiceResource[]>(
                `studio/${studioId}/service-resource/${serviceId}`,
            ),
        );
    }

    getByStudioResource(studioId: string, resourceId: string) {
        return lastValueFrom(
            this.http.get<ServiceResource[]>(
                `studio/${studioId}/service-resource/${resourceId}`,
            ),
        );
    }

    getByStudioServiceResource(
        studioId: string,
        serviceId: string,
        resourceId: number,
    ) {
        return lastValueFrom(
            this.http.get<ServiceResource[]>(
                `studio/${studioId}/service-resource/${serviceId}/${resourceId}`,
            ),
        );
    }

    create(
        studioId: string,
        serviceId: string,
        resourceId: number,
        quantity: number,
    ) {
        return lastValueFrom(
            this.http.post<ServiceResource>(`studio/${studioId}/service-resource`, {
                studioId,
                serviceId,
                resourceId,
                quantity,
            }),
        );
    }

    update(id: number, studioId: string, quantity: number) {
        return lastValueFrom(
            this.http.put<ServiceResource>(`studio/${studioId}/service-resource`, {
                id,
                studioId,
                quantity,
            }),
        );
    }

    delete(id: number, studioId: string) {
        return lastValueFrom(
            this.http.delete(`studio/${studioId}/service-resource`, {
                body: { id, studioId },
            }),
        );
    }
}
