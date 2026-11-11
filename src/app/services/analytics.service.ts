import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { AnalyticsOverview } from '../models/analytics.model';
import { formatDate } from '../helper/datetime.helper';

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
    private readonly http = inject(HttpClient);

    public async loadOverview(studioId: string, from: Date, to: Date) {
        const params = new HttpParams()
            .set('from', formatDate(from, 'yyyy-MM-dd'))
            .set('to', formatDate(to, 'yyyy-MM-dd'));
        return lastValueFrom(
            this.http.get<AnalyticsOverview>(`v2/studio/${studioId}/analytics`, {
                params,
            }),
        );
    }

    public download(
        studioId: string,
        from: Date,
        to: Date,
        type: 'csv' | 'pdf',
        language: string = 'de',
    ) {
        const params = new HttpParams()
            .set('from', formatDate(from, 'yyyy-MM-dd'))
            .set('to', formatDate(to, 'yyyy-MM-dd'))
            .set('language', language);
        return this.http.get(`v2/studio/${studioId}/analytics/${type}`, {
            params: params,
            responseType: 'blob',
        });
    }
}
