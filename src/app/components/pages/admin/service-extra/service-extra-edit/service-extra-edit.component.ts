import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { AppModule } from '../../../../../app.module';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { SYMBOL } from '../../../../../enum/symbol.enum';
import { NotificationService } from '../../../../../services/notification.service';
import { ServiceExtraService } from '../../../../../services/service-extra.service';
import { ServiceExtra } from '../../../../../models/service-extra.model';
import { Studio } from '../../../../../models/studio.model';
import { ServiceEmployee } from '../../../../../models/service-employee.model';
import { UserRelationship } from '../../../../../services/studio-employee.service';
import { ServiceExtraEmployee } from '../../../../../models/service-extra-employee.model';
import { ServiceExtraEmployeeService } from '../../../../../services/service-extra-employee.service';

@Component({
  selector: 'app-service-extra-edit',
  imports: [AppModule],
  templateUrl: './service-extra-edit.component.html',
  styleUrl: './service-extra-edit.component.scss',
})
export class ServiceExtraEditComponent implements OnInit {
  private readonly notification = inject(NotificationService);
  private readonly serviceExtraService = inject(ServiceExtraService);
  private readonly serviceExtraEmployeeService = inject(
    ServiceExtraEmployeeService
  );
  private readonly dialogRef = inject(MatDialogRef);
  private readonly dialogData = inject(MAT_DIALOG_DATA);
  private readonly cdr = inject(ChangeDetectorRef);

  SYMBOL = SYMBOL;

  studio!: Studio;
  form!: FormGroup;
  employeeForm!: FormGroup;
  serviceId!: string;
  serviceExtra!: ServiceExtra;
  serviceExtraEmployees: ServiceExtraEmployee[] = [];
  studioEmployees: UserRelationship[] = [];

  public ngOnInit(): void {
    if (this.dialogData?.serviceExtra) {
      this.studio = this.dialogData?.studio;
      this.serviceExtra = this.dialogData?.serviceExtra;
      this.serviceExtraEmployees = this.dialogData?.serviceExtraEmployees ?? [];
      this.studioEmployees = this.dialogData?.studioEmployees ?? [];
      this.createForm();
      this.fillForm();
    } else {
      this.notification.show(
        'Service extra must be provided',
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
      serviceId: new FormControl(this.serviceId),
      image: new FormControl(null),
      enabled: new FormControl(true, [Validators.required]),
      internal: new FormControl(false, [Validators.required]),
    });
    this.employeeForm = new FormGroup({
      employees: new FormControl([...this.serviceExtraEmployees]),
    });
  }

  private fillForm() {
    this.form.patchValue(this.serviceExtra);
    this.form.updateValueAndValidity();
    this.cdr.detectChanges();
  }

  public isEmployeeAssigned(employeeId: string) {
    return this.serviceExtraEmployees.find(
      (see) =>
        see.employeeId === employeeId &&
        see.serviceExtraId === this.serviceExtra.id
    );
  }

  public onEmployeeChanged(employeeId: string, event: any) {
    const add = event.checked;
    let employeeControlValue: ServiceExtraEmployee[] = this.employeeForm
      .get('employees')
      ?.getRawValue();
    const existed = employeeControlValue.find(
      (e) => e.employeeId === employeeId
    );
    if (add && !existed) {
      employeeControlValue.push({
        durationInMinutes: this.serviceExtra.durationInMinutes,
        employeeId: employeeId,
        price: this.serviceExtra.price,
        serviceExtraId: this.serviceExtra.id,
        createdAt: new Date(),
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

  public async onSave() {
    try {
      if (this.form.dirty && !this.form.invalid) {
        await this.serviceExtraService.update(this.form.value);
      }
      if (this.employeeForm.dirty && !this.employeeForm.invalid) {
        const originalEmployeeIds = this.serviceExtraEmployees.map(
          (se) => se.employeeId
        );
        const updatedEmployees: ServiceExtraEmployee[] =
          this.employeeForm.get('employees')?.value;
        const updatedEmployeesId = updatedEmployees.map((ue) => ue.employeeId);
        const employeeToRemove = this.serviceExtraEmployees.filter(
          (se) => !updatedEmployeesId.includes(se.employeeId)
        );
        const employeeToAdd = updatedEmployeesId.filter(
          (id) => !originalEmployeeIds.includes(id)
        );
        await Promise.all(
          employeeToRemove.map((e) =>
            this.serviceExtraEmployeeService.delete(
              this.serviceExtra.id,
              e.employeeId
            )
          )
        );
        await Promise.all(
          employeeToAdd.map((employeeId) =>
            this.serviceExtraEmployeeService.create(this.studio.id, {
              serviceExtraId: this.serviceExtra.id,
              employeeId: employeeId,
              price: this.serviceExtra.price,
              durationInMinutes: this.serviceExtra.durationInMinutes,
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
