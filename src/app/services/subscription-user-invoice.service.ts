import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { SubscriptionUserInvoice } from '../models/subscription-user-invoice.model';

@Injectable({ providedIn: 'root' })
export class SubscriptionUserInvoiceService {
    private readonly http = inject(HttpClient);

    getMyInvoices(pageIndex: number, pageSize: number) {
        const params = new HttpParams()
            .set('pageIndex', pageIndex)
            .set('pageSize', pageSize);
        return lastValueFrom(
            this.http.get<SubscriptionUserInvoice[]>('subscription-user-invoice/me', {
                params,
            }),
        );
    }
}
