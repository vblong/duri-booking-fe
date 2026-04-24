import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { Customer } from '../models/customer.model';
import { Paginable } from '../models/Pagination.model';

@Injectable({ providedIn: 'root' })
export class CustomerService {
    private readonly http = inject(HttpClient);

    getByStudioId(
        studioId: string,
        paginable: Paginable,
        filters: { tagIds: string[]; favEmployeeIds: string[] },
    ) {
        let params = new HttpParams()
            .set('pageSize', paginable.pageSize)
            .set('pageIndex', paginable.pageIndex)
            .set('searchTerm', paginable.searchTerm)
            .set('sortOrder', paginable.sortOrder)
            .set('sortKey', paginable.sortKey);
        if (filters?.tagIds?.length)
            params = params.set('tagIds', filters.tagIds.join(','));
        if (filters?.favEmployeeIds?.length)
            params = params.set('favEmployeeIds', filters.favEmployeeIds.join(','));

        return lastValueFrom(
            this.http.get<{ data: Customer[]; meta: Paginable }>(
                `customer-profile/studio/${studioId}`,
                {
                    params,
                },
            ),
        );
    }

    create(customer: Partial<Customer>) {
        return lastValueFrom(this.http.post<Customer>('customer', customer));
    }

    update(customer: Customer) {
        return lastValueFrom(this.http.put<Customer>('customer', customer));
    }

    getByBookingIds(studioId: string, bookingIds: string[]) {
        const params = new HttpParams().set('ids', bookingIds.join(','));
        return lastValueFrom(
            this.http.get<Customer[]>(
                `customer-profile/studio/${studioId}/bookings`,
                { params },
            ),
        );
    }

    searchByPhone(storeId: string, phone: string) {
        return lastValueFrom(
            this.http.get<Customer | null>(
                `customer/store/${storeId}/phone/${phone}`,
            ),
        );
    }

    delete(storeId: string, customerId: number) {
        return lastValueFrom(this.http.delete(`customer/${storeId}/${customerId}`));
    }
}
