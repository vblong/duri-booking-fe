import { Component, effect, inject, LOCALE_ID, OnInit } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { provideNativeDateAdapter } from '@angular/material/core';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogModule,
} from '@angular/material/dialog';
import {
  DayOfWeek,
  StudioEmployeeWorkingTime,
} from '../../../../../models/studio-employee-working-time.model';
import { NotificationService } from '../../../../../services/notification.service';
import { StudioEmployeeWorkingTimeService } from '../../../../../services/studio-employee-working-time.service';
import { UserRelationship } from '../../../../../services/studio-employee.service';
import { ConfirmationDialogComponent } from '../../../../ui/dialogs/confirmation/confirmation-dialog.component';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { TranslocoPipe } from '@jsverse/transloco';
import { StudioStore } from '../../../../../services/studio.store';
import { Studio } from '../../../../../models/studio.model';

@Component({
  selector: 'app-employee-edit-working-time',
  imports: [
    MatDialogModule,
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatIconModule,
    TranslocoPipe,
  ],
  templateUrl: './employee-edit-working-time.component.html',
  styleUrl: './employee-edit-working-time.component.scss',
  providers: [
    provideNativeDateAdapter(),
    { provide: LOCALE_ID, useValue: 'de-DE' },
  ],
})
export class EmployeeEditWorkingTimeComponent implements OnInit {
  private readonly dialogData = inject(MAT_DIALOG_DATA);
  private readonly matDialog = inject(MatDialog);
  private readonly seWorkingTimeService = inject(
    StudioEmployeeWorkingTimeService,
  );
  private readonly notification = inject(NotificationService);
  private readonly studioStore = inject(StudioStore);

  WEEK_DATES: DayOfWeek[] = [
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
    'saturday',
    'sunday',
  ];

  WeekdateTranslation = {
    monday: 'Common.Weekdate.Monday',
    tuesday: 'Common.Weekdate.Tuesday',
    wednesday: 'Common.Weekdate.Wednesday',
    thursday: 'Common.Weekdate.Thursday',
    friday: 'Common.Weekdate.Friday',
    saturday: 'Common.Weekdate.Saturday',
    sunday: 'Common.Weekdate.Sunday',
  };

  studio!: Studio;
  addNew = false;
  employee!: UserRelationship;
  shifts: StudioEmployeeWorkingTime[] = [];
  form: FormGroup[] = [];
  addForm!: FormGroup;

  get addableWeekdate(): DayOfWeek[] {
    const openedWeekDates = new Set(this.shifts.map((e) => e.dayOfWeek));

    return this.WEEK_DATES.filter((e) => openedWeekDates.has(e) === false);
  }

  get employeeName() {
    return this.employee?.name ?? '';
  }

  constructor() {
    effect(() => {
      const as = this.studioStore.getActive();
      if (as) this.studio = as;
    });
  }

  public ngOnInit(): void {
    this.employee = this.dialogData?.employee;
    this.createForm();
    this.loadWorkingTimes();
  }

  private async loadWorkingTimes() {
    if (!this.employee) {
      this.notification.showError('Team member not provided');
      return;
    }

    this.shifts = await this.seWorkingTimeService.loadByRelationshipId(
      this.employee.relationShip.id,
    );
    this.createForm();
  }

  private createForm() {
    this.form = [];
    this.shifts.forEach((s: StudioEmployeeWorkingTime) => {
      this.form.push(
        new FormGroup({
          id: new FormControl(s.id),
          startTime: new FormControl(s.startTime.slice(0, 5)),
          endTime: new FormControl(s.endTime.slice(0, 5)),
          dayOfWeek: new FormControl(s.dayOfWeek),
          studioEmployeeId: new FormControl(s.studioEmployeeId),
        }),
      );
    });
    this.addForm = new FormGroup({
      dayOfWeek: new FormControl(null, [Validators.required]),
      startTime: new FormControl('09:00', [Validators.required]),
      endTime: new FormControl('18:00', [Validators.required]),
    });
  }

  public async onEditWorkingTime(shiftId: string) {
    const f = this.form.find((ff) => ff.get('id')?.value === shiftId);
    if (!f) return;
    try {
      await this.seWorkingTimeService.update(f.value);
      f.markAsPristine();
      this.notification.showSaved();
      this.loadWorkingTimes();
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  public async onAddWorkingTime() {
    try {
      await this.seWorkingTimeService.create({
        ...this.addForm.value,
        studioEmployeeId: this.employee.relationShip.id,
      });
      this.notification.showSaved();
      this.addForm.reset();
      this.addForm.markAsPristine();
      this.addNew = false;
      this.loadWorkingTimes();
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  public onRemoveWorkingTime(id: string) {
    const d = this.matDialog.open(ConfirmationDialogComponent, {
      data: {
        title: 'Administration.Team.WorkingTimes.Delete',
        description: 'Administration.Team.WorkingTimes.DeleteDescription',
      },
    });
    d.afterClosed().subscribe(async (result) => {
      try {
        if (result) {
          await this.seWorkingTimeService.delete(id);
          this.notification.showDeleted();
          this.loadWorkingTimes();
        }
      } catch (err) {
        this.notification.showHttpErrorResponse(err);
      }
    });
  }

  public async onCreateByDefault() {
    const openedWeekDates = this.WEEK_DATES.filter((value: DayOfWeek) => {
      const start = this.studio[`${value}OpeningTime`];
      const end = this.studio[`${value}OpeningTime`];
      return start !== '00:00:00' && end !== '00:00:00';
    });
    const nonOpenedWeekDates = new Set(
      this.WEEK_DATES.filter((e) => openedWeekDates.includes(e) === false),
    );
    try {
      await Promise.all(
        openedWeekDates.map((value: DayOfWeek) => {
          const start = this.studio[`${value}OpeningTime`].slice(0, 5);
          const end = this.studio[`${value}ClosingTime`].slice(0, 5);
          const existed = this.shifts.find((e) => e.dayOfWeek === value);

          // Existed => Update
          if (existed) {
            return this.seWorkingTimeService.update({
              ...existed,
              startTime: start,
              endTime: end,
            });
          }
          // Not existed => Add new
          return this.seWorkingTimeService.create({
            dayOfWeek: value,
            startTime: start,
            endTime: end,
            studioEmployeeId: this.employee.relationShip.id,
          });
        }),
      );

      const shiftsToBeRemoved = this.shifts.filter((e) =>
        nonOpenedWeekDates.has(e.dayOfWeek),
      );
      await Promise.all(
        shiftsToBeRemoved.map((shift: StudioEmployeeWorkingTime) =>
          this.seWorkingTimeService.delete(shift.id),
        ),
      );
      this.loadWorkingTimes();
      this.notification.showSaved();
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }
}
