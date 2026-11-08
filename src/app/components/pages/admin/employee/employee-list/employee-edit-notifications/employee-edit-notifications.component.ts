import { Component, effect, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { NotificationPreferences } from '../../../../../../models/notification-preferences.model';
import { Studio } from '../../../../../../models/studio.model';
import { TableColumn } from '../../../../../../models/tableColumn.model';
import { NotificationPreferencesService } from '../../../../../../services/notification-preferences.service';
import { NotificationService } from '../../../../../../services/notification.service';
import { UserRelationship } from '../../../../../../services/studio-employee.service';
import { StudioStore } from '../../../../../../services/studio.store';
import { NotificationChannel } from '../../../../user-profile/user-notifications/notification-channels';
import {
  NotificationEvent,
  NotificationEventOwner,
} from '../../../../user-profile/user-notifications/notification-events';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TranslocoModule } from '@jsverse/transloco';
import { MatButtonModule } from '@angular/material/button';
import { StudioPermission } from '../../../../../../guards/studio-role-permission.list';
import { HasPermissionDirective } from '../../../../../../directives/has-permission.directive';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-employee-edit-notifications',
  imports: [
    MatDialogModule,
    MatCheckboxModule,
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    TranslocoModule,
    MatButtonModule,
    HasPermissionDirective,
    MatIconModule,
  ],
  templateUrl: './employee-edit-notifications.component.html',
  styleUrl: './employee-edit-notifications.component.scss',
})
export class EmployeeEditNotificationsComponent {
  StudioPermission = StudioPermission;
  private readonly GRID_SPAN = 12;
  private readonly CHANNEL_COLUMN_SPAN = 2;
  private readonly dialogData = inject(MAT_DIALOG_DATA);
  private readonly notificationPreferencesService = inject(
    NotificationPreferencesService,
  );
  private readonly studioStore = inject(StudioStore);
  private readonly notificationService = inject(NotificationService);

  studio!: Studio;
  employee!: UserRelationship;
  displayedColumns: TableColumn[] = [];
  notis: NotificationPreferences[] = [];
  rows: { [key: string]: any }[] = [];
  rowsOwner: { [key: string]: any }[] = [];

  constructor() {
    effect(() => {
      const st = this.studioStore.getActive();
      if (st) {
        this.studio = st;
        this.init();
      }
    });
  }

  private init() {
    this.employee = this.dialogData.employee;
    if (this.employee) this.loadData();
  }

  private async loadData() {
    this.notis = await this.notificationPreferencesService.getMyStudio(
      this.studio.id,
    );
    this.notis = this.notis.filter((e) => e.userId === this.employee.id);
    this.initTable();
  }

  private initTable() {
    const eventTypes = Object.values(NotificationEvent);
    const channels = [NotificationChannel.EMAIL];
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

    if (this.employee.relationShip.role === 'owner') {
      const ownerEventTypes = Object.values(NotificationEventOwner);
      for (let e of ownerEventTypes) {
        let r: { [key: string]: any } = { eventName: e };
        for (let c of channels) {
          const value =
            this.notis.find((np) => np.channel === c && np.event === e)
              ?.enabled ?? true;
          r[c] = value;
        }
        this.rowsOwner.push(r);
      }
    }
  }

  public async onChanges(data: boolean, event: string, channel: string) {
    try {
      await this.notificationPreferencesService.toggleMyStudio(
        this.studio.id,
        this.employee.id,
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
