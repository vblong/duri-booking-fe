import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { CustomerTag } from '../models/customer.model';

@Injectable({ providedIn: 'root' })
export class CustomerTagService {
    private readonly _http = inject(HttpClient);

    public getFromByStudio(studioId: string) {
        return lastValueFrom(
            this._http.get<CustomerTag[]>(`customer-tag/${studioId}`),
        );
    }

    public create(studioId: string, name: string) {
        return lastValueFrom(
            this._http.post<CustomerTag>(`customer-tag`, { studioId, name }),
        );
    }

    public update(studioId: string, newName: string, tagId: number) {
        return lastValueFrom(
            this._http.put<CustomerTag>(`customer-tag/${studioId}`, {
                id: tagId,
                newName: newName,
            }),
        );
    }

    public delete(tagId: number) {
        return lastValueFrom(this._http.delete(`customer-tag/${tagId}`));
    }
}
