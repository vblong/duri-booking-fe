import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { CustomerTagMap } from '../models/customer.model';

@Injectable({ providedIn: 'root' })
export class CustomerTagMapService {
    private readonly _http = inject(HttpClient);

    public async addTag(studioId: string, customerId: number, tagId: number) {
        return lastValueFrom(
            this._http.post<CustomerTagMap>(
                `studio/${studioId}/customer-tag/map/${customerId}/${tagId}`,
                {},
            ),
        );
    }

    public async removeTag(studioId: string, customerId: number, tagId: number) {
        return lastValueFrom(
            this._http.delete(
                `studio/${studioId}/customer-tag/map/${customerId}/${tagId}`,
                {},
            ),
        );
    }
}
