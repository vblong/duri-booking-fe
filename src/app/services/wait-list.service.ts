import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
    WaitList,
    WaitListJoinRequest,
    WaitListStatus,
} from '../models/wait-list.model';
import { lastValueFrom } from 'rxjs';

export interface WaitListGetListByStudioRequest {
    studioId: string;
    dateFrom: Date;
    dateTo: Date;
    statuses: WaitListStatus[];
    includeFlexible: boolean;
}
@Injectable({ providedIn: 'root' })
export class WaitListService {
    private readonly http = inject(HttpClient);

    joinWaitListClient(input: WaitListJoinRequest) {
        return lastValueFrom(this.http.post<WaitList>(`wait-list`, input));
    }

    getByStudio(studioId: string, input: WaitListGetListByStudioRequest) {
        return lastValueFrom(
            this.http.post<WaitList[]>(`studio/${studioId}/wait-list`, input),
        );
    }

    changeStatus(id: number, studioId: string, status: WaitListStatus) {
        return lastValueFrom(
            this.http.put<WaitList>(`studio/${studioId}/wait-list/${id}`, {
                studioId,
                status,
            }),
        );
    }

    delete(id: number, studioId: string) {
        return lastValueFrom(
            this.http.delete(`studio/${studioId}/wait-list/${id}`),
        );
    }
}
