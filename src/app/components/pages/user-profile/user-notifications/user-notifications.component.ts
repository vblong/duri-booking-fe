import { Component, inject, OnInit } from '@angular/core';
import { AppModule } from '../../../../app.module';
import { TableColumn } from '../../../../models/tableColumn.model';
import {
  NotificationEvent,
  NotificationEventOwner,
} from './notification-events';
import { NotificationChannel } from './notification-channels';
import { A11yModule } from '@angular/cdk/a11y';
import { NotificationPreferencesService } from '../../../../services/notification-preferences.service';
import { NotificationService } from '../../../../services/notification.service';
import { NotificationPreferences } from '../../../../models/notification-preferences.model';

@Component({
  selector: 'app-user-notifications',
  imports: [AppModule, A11yModule],
  templateUrl: './user-notifications.component.html',
  styleUrl: './user-notifications.component.scss',
})
export class UserNotificationsComponent implements OnInit {
  private readonly GRID_SPAN = 12;
  private readonly CHANNEL_COLUMN_SPAN = 2;
  private readonly notificationPreferencesService = inject(
    NotificationPreferencesService,
  );
  private readonly notificationService = inject(NotificationService);

  displayedColumns: TableColumn[] = [];
  notis: NotificationPreferences[] = [];
  rows: { [key: string]: any }[] = [];
  public ngOnInit(): void {
    this.loadData();
  }

  private initTable() {
    const channels = Object.values(NotificationChannel);
    const nameSpan =
      this.GRID_SPAN - channels.length * this.CHANNEL_COLUMN_SPAN;
    this.displayedColumns.push({
      columnLabel: 'Profile.Notification.Event.Name',
      property: 'eventName',
      span: nameSpan > 0 ? nameSpan : 1,
    });
    for (let c of channels) {
      this.displayedColumns.push({
        columnLabel: `Profile.Notification.Channel.${c}`,
        property: c,
        span: this.CHANNEL_COLUMN_SPAN,
      });
    }

    const eventTypes = Object.values(NotificationEvent);
    for (let e of eventTypes) {
      let r: { [key: string]: any } = { eventName: e };
      for (let c of channels) {
        const value =
          this.notis.find((np) => np.channel === c && np.event === e)
            ?.enabled ?? true;
        r[c] = value;
      }
      this.rows.push(r);
    }
  }

  private async loadData() {
    this.notis = await this.notificationPreferencesService.getMy();
    this.initTable();
  }

  public async onChanges(data: boolean, event: string, channel: string) {
    try {
      await this.notificationPreferencesService.toggleMy(
        event as any,
        channel as any,
        data,
      );
      this.notificationService.showSaved();
    } catch (err: any) {
      this.notificationService.showHttpErrorResponse(err);
    }
  }
}
