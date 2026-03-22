import { Component, inject, Input, OnInit } from '@angular/core';
import { AppModule } from '../../../../../app.module';
import { Studio } from '../../../../../models/studio.model';
import { TableColumn } from '../../../../../models/tableColumn.model';
import { MatDialog } from '@angular/material/dialog';
import { EditTimeDialogComponent } from './edit-time-dialog/edit-time-dialog.component';
import { StudioStore } from '../../../../../services/studio.store';

@Component({
  selector: 'app-opening-hours',
  imports: [AppModule],
  templateUrl: './opening-hours.component.html',
  styleUrl: './opening-hours.component.scss'
})
export class OpeningHoursComponent implements OnInit {
  private readonly matDialog = inject(MatDialog);
  private readonly studioStore = inject(StudioStore);

  studio!: Studio

  displayedColumns: TableColumn[] = [
    { columnLabel: 'Common.Weekdate.Title', property: 'weekdate', span: 4 },
    { columnLabel: 'Administration.Store.Settings.OpeningHours.From', property: 'from', span: 4 },
    { columnLabel: 'Administration.Store.Settings.OpeningHours.To', property: 'to', span: 3 },
    { columnLabel: '', property: 'actions', span: 1 }
  ]

  public WEEKDATES = [
    { label: 'monday', enabled: true },
    { label: 'tuesday', enabled: true },
    { label: 'wednesday', enabled: true },
    { label: 'thursday', enabled: true },
    { label: 'friday', enabled: true },
    { label: 'saturday', enabled: true },
    { label: 'sunday', enabled: true },
  ];

  rows: { weekdate: string, from: string, to: string, key: string }[] = [];

  public ngOnInit(): void {
    this.init();
  }

  private init() {
    const activeStudio = this.studioStore.getActive();
    if (!activeStudio) return;
    this.studio = activeStudio;
    this.rows = []
    for (let wd of this.WEEKDATES) {
      const openKey = `${wd.label}OpeningTime` as keyof Studio;
      const closeKey = `${wd.label}ClosingTime` as keyof Studio;
      this.rows.push({
        weekdate: `Common.Weekdate.${String(wd.label).charAt(0).toUpperCase() + String(wd.label).slice(1)}`,
        from: this.formatTimeForDisplay(this.studio[openKey] as string),
        to: this.formatTimeForDisplay(this.studio[closeKey] as string),
        key: wd.label
      })
    }
  }
  private formatTimeForDisplay(time: string): string {
    if (!time) return '';
    // If time is in HH:MM:SS format, convert to HH:MM
    if (time.includes(':')) {
      const parts = time.split(':');
      const result = `${parts[0].padStart(2, '0')}:${parts[1].padStart(2, '0')}`;
      if (result == '00:00') return ''
      return result;
    }
    return time;
  }

  public onEdit(weekdate: string) {
    const d = this.matDialog.open(EditTimeDialogComponent, {
      data: {
        studio: this.studio,
        weekdate: weekdate
      },
      width: '80vw'
    });
    d.afterClosed().subscribe(() => this.init());
  }
}
