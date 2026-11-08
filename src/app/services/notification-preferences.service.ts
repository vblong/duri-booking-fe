import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { NotificationEvent } from '../components/pages/user-profile/user-notifications/notification-events';
import { NotificationChannel } from '../components/pages/user-profile/user-notifications/notification-channels';
import { NotificationPreferences } from '../models/notification-preferences.model';

@Injectable({ providedIn: 'root' })
export class NotificationPreferencesService {
    private readonly http = inject(HttpClient);

    getMy() {
        return lastValueFrom(
            this.http.get<NotificationPreferences[]>('notification-preferences/me'),
        );
    }

    toggleMy(
        event: NotificationEvent,
        channel: NotificationChannel,
        enabled: boolean,
    ) {
        return lastValueFrom(
            this.http.post<NotificationPreferences>(`notification-preferences`, {
                event,
                channel,
                enabled,
            }),
        );
    }

    getMyStudio(studioId: string) {
        return lastValueFrom(
            this.http.get<NotificationPreferences[]>(
                `studio/${studioId}/notification-preferences`,
            ),
        );
    }

    toggleMyStudio(
        studioId: string,
        userId: string,
        event: NotificationEvent,
        channel: NotificationChannel,
        enabled: boolean,
    ) {
        return lastValueFrom(
            this.http.post<NotificationPreferences>(
                `studio/${studioId}/notification-preferences`,
                { studioId, userId, event, channel, enabled },
            ),
        );
    }
}
