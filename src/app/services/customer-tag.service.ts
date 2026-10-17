import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { lastValueFrom, tap } from 'rxjs';
import { CustomerTag } from '../models/customer.model';
import { CustomerTagStore } from './customer-tag.stores';

@Injectable({ providedIn: 'root' })
export class CustomerTagService {
    private readonly _http = inject(HttpClient);
    private readonly customerTagStore = inject(CustomerTagStore);

    public getFromByStudio(studioId: string) {
        return lastValueFrom(
            this._http.get<CustomerTag[]>(`studio/${studioId}/customer-tag`).pipe(
                tap((customerTag: CustomerTag[]) => {
                    this.customerTagStore.set(customerTag);
                }),
            ),
        );
    }

    public create(studioId: string, name: string) {
        return lastValueFrom(
            this._http.post<CustomerTag>(`studio/${studioId}/customer-tag`, {
                studioId,
                name,
            }),
        );
    }

    public update(studioId: string, newName: string, tagId: number) {
        return lastValueFrom(
            this._http.put<CustomerTag>(`studio/${studioId}/customer-tag`, {
                id: tagId,
                newName: newName,
            }),
        );
    }

    public delete(studioId: string, tagId: number) {
        return lastValueFrom(
            this._http.delete(`studio/${studioId}/customer-tag/${tagId}`),
        );
    }
}
