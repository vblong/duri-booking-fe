import { Component, effect, inject, OnInit } from '@angular/core';
import { AppModule } from '../../../../../../app.module';
import { UserRelationship } from '../../../../../../services/studio-employee.service';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { NotificationPreferences } from '../../../../../../models/notification-preferences.model';
import { TableColumn } from '../../../../../../models/tableColumn.model';
import { NotificationPreferencesService } from '../../../../../../services/notification-preferences.service';
import { NotificationEvent } from '../../../../user-profile/user-notifications/notification-events';
import { NotificationChannel } from '../../../../user-profile/user-notifications/notification-channels';
import { StudioStore } from '../../../../../../services/studio.store';
import { Studio } from '../../../../../../models/studio.model';
import { NotificationService } from '../../../../../../services/notification.service';

@Component({
  selector: 'app-employee-edit-notifications',
  imports: [AppModule],
  templateUrl: './employee-edit-notifications.component.html',
  styleUrl: './employee-edit-notifications.component.scss'
})
export class EmployeeEditNotificationsComponent {
  private readonly GRID_SPAN = 12;
  private readonly CHANNEL_COLUMN_SPAN = 2;
  private readonly dialogData = inject(MAT_DIALOG_DATA)
  private readonly notificationPreferencesService = inject(NotificationPreferencesService);
  private readonly studioStore = inject(StudioStore);
  private readonly notificationService = inject(NotificationService);

  studio!: Studio;
  employee!: UserRelationship;
  displayedColumns: TableColumn[] = []
  notis: NotificationPreferences[] = [];
  rows: { [key: string]: any }[] = [];

  constructor() {
    effect(() => {
      const st = this.studioStore.getActive();
      if (st) { this.studio = st; this.init(); }
    })
  }

  private init() {
    this.employee = this.dialogData.employee;
    if (this.employee) this.loadData();
  }

  private async loadData() {
    this.notis = await this.notificationPreferencesService.getMyStudio(this.studio.id);
    this.notis = this.notis.filter(e => e.userId === this.employee.id);
    this.initTable();
  }


  private initTable() {
    const eventTypes = Object.values(NotificationEvent);
    const channels = Object.values(NotificationChannel);
    const nameSpan = this.GRID_SPAN - channels.length * this.CHANNEL_COLUMN_SPAN;
    this.displayedColumns.push({ columnLabel: 'Profile.Notification.Event.Name', property: 'eventName', span: nameSpan > 0 ? nameSpan : 1 })
    for (let c of channels) {
      this.displayedColumns.push({
        columnLabel: `Profile.Notification.Channel.${c}`,
        property: c,
        span: this.CHANNEL_COLUMN_SPAN
      });
    }

    for (let e of eventTypes) {
      let r: { [key: string]: any } = { eventName: e };
      for (let c of channels) {
        const value = this.notis.find(np => np.channel === c && np.event === e)?.enabled ?? true;
        r[c] = value;

      }
      this.rows.push(r)
    }
  }

  public async onChanges(data: boolean, event: string, channel: string) {
    try {
      await this.notificationPreferencesService.toggleMyStudio(this.studio.id, this.employee.id, event as any, channel as any, data);
      this.notificationService.showSaved();
    } catch (err: any) {
      this.notificationService.showHttpErrorResponse(err);
    }
  }
}
