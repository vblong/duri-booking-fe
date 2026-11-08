import { Component, inject, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Studio } from '../../../../../models/studio.model';
import { TableColumn } from '../../../../../models/tableColumn.model';
import { StudioStore } from '../../../../../services/studio.store';
import { EditTimeDialogComponent } from './edit-time-dialog/edit-time-dialog.component';
import { MatCardModule } from '@angular/material/card';
import { TranslocoPipe } from '@jsverse/transloco';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { HasPermissionDirective } from '../../../../../directives/has-permission.directive';
import { StudioPermission } from '../../../../../guards/studio-role-permission.list';

@Component({
  selector: 'app-opening-hours',
  imports: [
    MatCardModule,
    TranslocoPipe,
    MatIconModule,
    MatButtonModule,
    HasPermissionDirective,
  ],
  templateUrl: './opening-hours.component.html',
  styleUrl: './opening-hours.component.scss',
})
export class OpeningHoursComponent implements OnInit {
  StudioPermission = StudioPermission;
  private readonly matDialog = inject(MatDialog);
  private readonly studioStore = inject(StudioStore);

  studio!: Studio;

  displayedColumns: TableColumn[] = [
    { columnLabel: 'Common.Weekdate.Title', property: 'weekdate', span: 4 },
    {
      columnLabel: 'Administration.Store.Settings.OpeningHours.From',
      property: 'from',
      span: 4,
    },
    {
      columnLabel: 'Administration.Store.Settings.OpeningHours.To',
      property: 'to',
      span: 3,
    },
    { columnLabel: '', property: 'actions', span: 1 },
  ];

  public WEEKDATES = [
    { label: 'monday', enabled: true },
    { label: 'tuesday', enabled: true },
    { label: 'wednesday', enabled: true },
    { label: 'thursday', enabled: true },
    { label: 'friday', enabled: true },
    { label: 'saturday', enabled: true },
    { label: 'sunday', enabled: true },
  ];

  rows: { weekdate: string; from: string; to: string; key: string }[] = [];

  public ngOnInit(): void {
    this.init();
  }

  private init() {
    const activeStudio = this.studioStore.getActive();
    if (!activeStudio) return;
    this.studio = activeStudio;
    this.rows = [];
    for (let wd of this.WEEKDATES) {
      const openKey = `${wd.label}OpeningTime` as keyof Studio;
      const closeKey = `${wd.label}ClosingTime` as keyof Studio;
      this.rows.push({
        weekdate: `Common.Weekdate.${String(wd.label).charAt(0).toUpperCase() + String(wd.label).slice(1)}`,
        from: this.formatTimeForDisplay(this.studio[openKey] as string),
        to: this.formatTimeForDisplay(this.studio[closeKey] as string),
        key: wd.label,
      });
    }
  }
  private formatTimeForDisplay(time: string): string {
    if (!time) return '';
    // If time is in HH:MM:SS format, convert to HH:MM
    if (time.includes(':')) {
      const parts = time.split(':');
      const result = `${parts[0].padStart(2, '0')}:${parts[1].padStart(2, '0')}`;
      if (result == '00:00') return '';
      return result;
    }
    return time;
  }

  public onEdit(weekdate: string) {
    const d = this.matDialog.open(EditTimeDialogComponent, {
      data: {
        studio: this.studio,
        weekdate: weekdate,
      },
      width: '80vw',
    });
    d.afterClosed().subscribe(() => this.init());
  }
}
