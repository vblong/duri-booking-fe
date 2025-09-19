import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { AppModule } from '../../../../../app.module';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { NotificationService } from '../../../../../services/notification.service';
import { ServiceService } from '../../../../../services/service.service';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { SYMBOL } from '../../../../../enum/symbol.enum';
import { Service } from '../../../../../models/service.model';
import { Location } from '@angular/common';
import { ServiceEmployee } from '../../../../../models/service-employee.model';
import { UserRelationship } from '../../../../../services/studio-employee.service';
import { ServiceEditEmployeeComponent } from './service-edit-employee/service-edit-employee.component';
import { ServiceEmployeeService } from '../../../../../services/service-employee.service';
import { Studio } from '../../../../../models/studio.model';

@Component({
  selector: 'app-service-edit',
  imports: [AppModule, ServiceEditEmployeeComponent],
  templateUrl: './service-edit.component.html',
  styleUrl: './service-edit.component.scss',
})
export class ServiceEditComponent implements OnInit {
  private readonly serviceService = inject(ServiceService);
  private readonly dialogData = inject(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef);
  private readonly notification = inject(NotificationService);
  public readonly location = inject(Location);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly serviceEmployeeService = inject(ServiceEmployeeService);

  SYMBOL = SYMBOL;

  studio!: Studio;
  form!: FormGroup;
  employeeForm!: FormGroup;
  serviceGroupId: string = '';
  imagePreviewUrl!: string | ArrayBuffer | null;
  service!: Service;
  serviceEmployees: ServiceEmployee[] = [];
  studioEmployees: UserRelationship[] = [];

  ngOnInit(): void {
    if (this.dialogData?.service) {
      this.studio = this.dialogData?.studio;
      this.service = this.dialogData.service;
      this.serviceEmployees = this.dialogData?.serviceEmployees ?? [];
      this.studioEmployees = this.dialogData?.studioEmployees ?? [];
      this.createForm();
      this.fillForm();
    } else {
      this.notification.show(
        'Service must be provided',
        '',
        2000,
        'vui-notification-warning'
      );
      this.dialogRef.close();
    }
  }

  private createForm() {
    this.form = new FormGroup({
      id: new FormControl('', Validators.required),
      name: new FormControl('', Validators.required),
      description: new FormControl(''),
      price: new FormControl(0, [Validators.required, Validators.min(0)]),
      durationInMinutes: new FormControl(10, [Validators.required]),
      sortOrder: new FormControl(0),
      enabled: new FormControl(true, [Validators.required]),
      internal: new FormControl(false, [Validators.required]),
    });
    this.employeeForm = new FormGroup({
      employees: new FormControl([...this.serviceEmployees]),
    });
    this.employeeForm.valueChanges.subscribe((change) => {});
  }

  private fillForm(): void {
    this.form.patchValue(this.service);
    this.form.updateValueAndValidity();
    this.cdr.detectChanges();
  }

  public isEmployeeAssigned(employeeId: string) {
    return this.serviceEmployees.find(
      (se) => se.employeeId === employeeId && se.serviceId === this.service.id
    );
  }

  public onEmployeeChanged(employeeId: string, event: any) {
    const add = event.checked;
    let employeeControlValue: ServiceEmployee[] = this.employeeForm
      .get('employees')
      ?.getRawValue();
    const existed = employeeControlValue.find(
      (e) => e.employeeId === employeeId
    );
    if (add && !existed) {
      employeeControlValue.push({
        createdAt: new Date(),
        durationInMinutes: this.service.durationInMinutes,
        employeeId: employeeId,
        price: this.service.price,
        serviceId: this.service.id,
        updatedAt: new Date(),
      });
    }
    if (!add && existed) {
      employeeControlValue = employeeControlValue.filter(
        (e) => e.employeeId !== employeeId
      );
    }
    this.employeeForm.get('employees')?.patchValue(employeeControlValue);
    this.employeeForm.markAsDirty();
  }

  async onSave() {
    try {
      if (this.form.dirty && !this.form.invalid) {
        await this.serviceService.update(this.form.value);
      }
      if (this.employeeForm.dirty && !this.employeeForm.invalid) {
        const originalEmployeeIds = this.serviceEmployees.map(
          (se) => se.employeeId
        );
        const updatedEmployes: ServiceEmployee[] =
          this.employeeForm.get('employees')?.value;
        const updatedEmployeesId = updatedEmployes.map((ue) => ue.employeeId);
        const employeeToRemove = this.serviceEmployees.filter(
          (se) => !updatedEmployeesId.includes(se.employeeId)
        );
        const employeeToAdd = updatedEmployeesId.filter(
          (id) => !originalEmployeeIds.includes(id)
        );
        await Promise.all(
          employeeToRemove.map((e) =>
            this.serviceEmployeeService.delete(this.service.id, e.employeeId)
          )
        );
        await Promise.all(
          employeeToAdd.map((employeeId) =>
            this.serviceEmployeeService.create(this.studio.id, {
              serviceId: this.service.id,
              employeeId: employeeId,
              price: this.service.price,
              durationInMinutes: this.service.durationInMinutes,
            })
          )
        );
      }
      this.dialogRef.close(true);
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }
}
