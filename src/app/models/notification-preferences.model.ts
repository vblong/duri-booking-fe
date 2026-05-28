import { NotificationChannel } from '../components/pages/user-profile/user-notifications/notification-channels';
import {
    NotificationEvent,
    NotificationEventOwner,
} from '../components/pages/user-profile/user-notifications/notification-events';

export interface NotificationPreferences {
    id: number;
    userId: string;
    studioId: string | null;
    channel: NotificationChannel;
    event: NotificationEvent | NotificationEventOwner;
    enabled: boolean;
}
