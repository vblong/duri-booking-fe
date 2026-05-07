import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { StudioEmployeeRole } from '../../../../../models/studio-employee.model';
import { AuthService } from '../../../../../services/auth.service';
import { NotificationService } from '../../../../../services/notification.service';
import {
  StudioEmployeeService,
  UserRelationship,
} from '../../../../../services/studio-employee.service';
import { StudioEmployeeStore } from '../../../../../services/studio-employee.store';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatRadioModule } from '@angular/material/radio';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'app-employee-edit',
  imports: [
    MatDialogModule,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatRadioModule,
    MatIconModule,
    MatButtonModule,
    MatInputModule,
    TranslocoPipe,
  ],
  templateUrl: './employee-edit.component.html',
  styleUrl: './employee-edit.component.scss',
})
export class EmployeeEditComponent implements OnInit {
  StudioEmployeeRole = StudioEmployeeRole;
  private readonly dialogData = inject(MAT_DIALOG_DATA);
  private readonly studioEmployeeStore = inject(StudioEmployeeStore);
  private readonly studioEmployeeService = inject(StudioEmployeeService);
  private readonly notification = inject(NotificationService);
  private readonly authService = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);

  loggedInId: string = '';
  employee!: UserRelationship;
  currentRole: StudioEmployeeRole = this.studioEmployeeStore.currentRole();

  form!: FormGroup;

  public ngOnInit(): void {
    this.employee = this.dialogData?.employee;
    this.authService.user$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((u) => {
        if (u) this.loggedInId = u.id;
      });
    this.createForm();
    this.fillForm();
  }

  private createForm() {
    this.form = new FormGroup({
      role: new FormControl(['', [Validators.required]]),
      alias: new FormControl(['']),
      description: new FormControl(['']),
    });
  }

  private fillForm() {
    this.form.patchValue(this.employee.relationShip);
  }

  public async onSave() {
    try {
      await this.studioEmployeeService.update(
        this.employee.relationShip.studioId,
        this.employee.relationShip.employeeId,
        this.form.value.role,
        this.form.value.alias,
        this.form.value.description,
      );
      this.notification.showSaved();
      this.form.markAsPristine();
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  public canManageEmployee(allowManageSelf: boolean): boolean {
    const theEmployee = this.employee;
    if (!theEmployee) return false;

    // Can't manage self
    if (!allowManageSelf && this.loggedInId === theEmployee.id) return false;

    const currentRole = this.studioEmployeeStore.currentRole();

    // Employee && observer can't manage other employee
    if (
      [StudioEmployeeRole.employee, StudioEmployeeRole.observer].includes(
        currentRole,
      )
    )
      return false;
    // Manager can't manage owner and other managers
    if (
      currentRole === StudioEmployeeRole.manager &&
      [StudioEmployeeRole.owner].includes(theEmployee.relationShip.role)
    )
      return false;
    // Otherwise you can
    return true;
  }
}
