import { Component, inject, OnInit } from '@angular/core';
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

  employee!: UserRelationship;
  currentRole: StudioEmployeeRole = this.studioEmployeeStore.currentRole();

  form!: FormGroup;
  public ngOnInit(): void {
    this.employee = this.dialogData?.employee;
    this.createForm();
    this.fillForm();
  }

  private createForm() {
    this.form = new FormGroup({
      role: new FormControl(['', [Validators.required]]),
    });
  }

  private fillForm() {
    const editingEmployeeRole = this.employee.relationShip.role;
    const roleControl = this.form.get('role');
    roleControl?.patchValue(editingEmployeeRole);
  }

  public async onSave() {
    try {
      await this.studioEmployeeService.update(
        this.employee.relationShip.studioId,
        this.employee.relationShip.employeeId,
        this.form.value.role
      );
      this.notification.showSaved();
      this.form.markAsPristine();
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }
}
