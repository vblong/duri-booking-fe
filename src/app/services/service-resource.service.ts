import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { lastValueFrom } from "rxjs";
import { ServiceResource } from "../models/service-resource.model";

@Injectable({ providedIn: 'root' })
export class ServiceResourceService {
    private readonly http = inject(HttpClient);

    getByStudioService(studioId: string, serviceId: string) {
        return lastValueFrom(this.http.get<ServiceResource[]>(`service-resource/${studioId}/${serviceId}`))
    }

    getByStudioResource(studioId: string, resourceId: string) {
        return lastValueFrom(this.http.get<ServiceResource[]>(`service-resource/${studioId}/${resourceId}`))
    }

    getByStudioServiceResource(studioId: string, serviceId: string, resourceId: number) {
        return lastValueFrom(this.http.get<ServiceResource[]>(`service-resource/${studioId}/${serviceId}/${resourceId}`))
    }

    create(studioId: string, serviceId: string, resourceId: number, quantity: number) {
        return lastValueFrom(this.http.post<ServiceResource>(`service-resource`, { studioId, serviceId, resourceId, quantity }))
    }
    update(id: number, studioId: string, quantity: number) {
        return lastValueFrom(this.http.put<ServiceResource>('service-resource', { id, studioId, quantity }))
    }
    delete(id: number, studioId: string) {
        return lastValueFrom(this.http.delete('service-resource', { body: { id, studioId } }))
    }
}