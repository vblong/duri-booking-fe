import { Component, inject, LOCALE_ID, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import { AppModule } from '../../../../../app.module';
import {
  DayOfWeek,
  StudioEmployeeWorkingTime,
} from '../../../../../models/studio-employee-working-time.model';
import { NotificationService } from '../../../../../services/notification.service';
import { StudioEmployeeWorkingTimeService } from '../../../../../services/studio-employee-working-time.service';
import { UserRelationship } from '../../../../../services/studio-employee.service';
import { ConfirmationDialogComponent } from '../../../../ui/dialogs/confirmation/confirmation-dialog.component';

@Component({
  selector: 'app-employee-edit-working-time',
  imports: [AppModule],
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
    StudioEmployeeWorkingTimeService
  );
  private readonly notification = inject(NotificationService);
  private readonly fb = inject(FormBuilder);

  WEEK_DATES: DayOfWeek[] = [
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
    'saturday',
    'sunday',
  ];

  addNew = false;
  employee!: UserRelationship;
  shifts: StudioEmployeeWorkingTime[] = [];
  form: FormGroup[] = [];
  addForm!: FormGroup;

  get employeeName() {
    return this.employee?.name ?? '';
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
      this.employee.relationShip.id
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
        })
      );
    });
    this.addForm = new FormGroup({
      dayOfWeek: new FormControl(null, [Validators.required]),
      startTime: new FormControl(null, [Validators.required]),
      endTime: new FormControl(null, [Validators.required]),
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
        title: 'Delete working time',
        description: 'Are you sure?',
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
}
