import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { Customer } from '../models/customer.model';
import { Paginable } from '../models/Pagination.model';

@Injectable({ providedIn: 'root' })
export class CustomerService {
    private readonly http = inject(HttpClient);

    getByStudioId(studioId: string, paginable: Paginable) {
        const params = new HttpParams()
            .set('pageSize', paginable.pageSize)
            .set('pageIndex', paginable.pageIndex)
            .set('searchTerm', paginable.searchTerm)
            .set('sortOrder', paginable.sortOrder)
            .set('sortKey', paginable.sortKey);
        return lastValueFrom(
            this.http.get<Customer[]>(`customer-profile/studio/${studioId}`, {
                params,
            }),
        );
    }

    update(customer: Customer) {
        return lastValueFrom(this.http.post<Customer>('customer', customer));
    }
}
