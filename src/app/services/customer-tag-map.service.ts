import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { CustomerTagMap } from '../models/customer.model';

@Injectable({ providedIn: 'root' })
export class CustomerTagMapService {
    private readonly _http = inject(HttpClient);

    public async addTag(customerId: number, tagId: number) {
        return lastValueFrom(
            this._http.post<CustomerTagMap>(
                `customer-tag/map/${customerId}/${tagId}`,
                {},
            ),
        );
    }

    public async removeTag(customerId: number, tagId: number) {
        return lastValueFrom(
            this._http.delete(`customer-tag/map/${customerId}/${tagId}`, {}),
        );
    }
}
