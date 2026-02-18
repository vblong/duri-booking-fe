import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { AppModule } from '../../../../../app.module';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import {
  StudioEmployeeService,
  UserRelationship,
} from '../../../../../services/studio-employee.service';
import { StudioEmployeeRole } from '../../../../../models/studio-employee.model';
import { StudioEmployeeStore } from '../../../../../services/studio-employee.store';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NotificationService } from '../../../../../services/notification.service';
import { AuthService } from '../../../../../services/auth.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-employee-edit',
  imports: [AppModule],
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
