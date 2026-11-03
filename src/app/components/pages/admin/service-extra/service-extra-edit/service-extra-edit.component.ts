import {
  ChangeDetectorRef,
  Component,
  DestroyRef,
  inject,
  OnInit,
} from '@angular/core';
import { AppModule } from '../../../../../app.module';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  MatDialogRef,
  MAT_DIALOG_DATA,
  MatDialogModule,
} from '@angular/material/dialog';
import { SYMBOL } from '../../../../../enum/symbol.enum';
import { NotificationService } from '../../../../../services/notification.service';
import { ServiceExtraService } from '../../../../../services/service-extra.service';
import { ServiceExtra } from '../../../../../models/service-extra.model';
import { Studio } from '../../../../../models/studio.model';
import { UserRelationship } from '../../../../../services/studio-employee.service';
import { ServiceExtraEmployee } from '../../../../../models/service-extra-employee.model';
import { ServiceExtraEmployeeService } from '../../../../../services/service-extra-employee.service';
import { combineLatest, Observable } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { StudioPermission } from '../../../../../guards/studio-role-permission.list';
import { StudioRolePermissionService } from '../../../../../services/studio-role-permission.service';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-service-extra-edit',
  imports: [
    MatDialogModule,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
  ],
  templateUrl: './service-extra-edit.component.html',
  styleUrl: './service-extra-edit.component.scss',
})
export class ServiceExtraEditComponent implements OnInit {
  StudioPermission = StudioPermission;
  private readonly notification = inject(NotificationService);
  private readonly serviceExtraService = inject(ServiceExtraService);
  private readonly serviceExtraEmployeeService = inject(
    ServiceExtraEmployeeService,
  );
  private readonly dialogRef = inject(MatDialogRef);
  private readonly dialogData = inject(MAT_DIALOG_DATA);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly studioRolePermissionService = inject(
    StudioRolePermissionService,
  );

  SYMBOL = SYMBOL;

  studio!: Studio;
  form!: FormGroup;
  employeeForm!: FormGroup; // TODO Deprecated (the feature is moved to another dialog)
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
      this.notification.showError('Service extra must be provided');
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
      applyToEmployees: new FormControl(false),
    });
    this.employeeForm = new FormGroup({
      employees: new FormControl([...this.serviceExtraEmployees]),
    });
    this.form.get('applyToEmployees')?.disable();
    const obs = {
      priceChanges: this.form.get('price')?.valueChanges as Observable<number>,
      durationChanges: this.form.get('durationInMinutes')
        ?.valueChanges as Observable<number>,
    };
    combineLatest(obs)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        if (
          this.form.get('price')?.dirty ||
          this.form.get('durationInMinutes')?.dirty
        ) {
          this.form.get('applyToEmployees')?.enable();
          this.form.get('applyToEmployees')?.setValue(true);
        }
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
        see.serviceExtraId === this.serviceExtra.id,
    );
  }

  public onEmployeeChanged(employeeId: string, event: any) {
    const add = event.checked;
    let employeeControlValue: ServiceExtraEmployee[] = this.employeeForm
      .get('employees')
      ?.getRawValue();
    const existed = employeeControlValue.find(
      (e) => e.employeeId === employeeId,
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
        (e) => e.employeeId !== employeeId,
      );
    }
    this.employeeForm.get('employees')?.patchValue(employeeControlValue);
    this.employeeForm.markAsDirty();
  }

  public async onSave() {
    try {
      const priceOrDurationChanged =
        this.form.get('price')?.dirty ||
        this.form.get('durationInMinutes')?.dirty;
      const applyToEmployees =
        this.form.get('applyToEmployees')?.enabled &&
        this.form.get('applyToEmployees')?.value;

      if (this.form.dirty && !this.form.invalid) {
        await this.serviceExtraService.update(this.studio.id, this.form.value);
      }
      if (this.employeeForm.dirty && !this.employeeForm.invalid) {
        const originalEmployeeIds = new Set(
          this.serviceExtraEmployees.map((se) => se.employeeId),
        );
        const updatedEmployees: ServiceExtraEmployee[] =
          this.employeeForm.get('employees')?.value;
        const updatedEmployeesId = updatedEmployees.map((ue) => ue.employeeId);
        const employeeToRemove = this.serviceExtraEmployees.filter(
          (se) => !updatedEmployeesId.includes(se.employeeId),
        );
        const employeeToAdd = updatedEmployeesId.filter(
          (id) => !originalEmployeeIds.has(id),
        );
        await Promise.all(
          employeeToRemove.map((e) =>
            this.serviceExtraEmployeeService.delete(
              this.studio.id,
              this.serviceExtra.id,
              e.employeeId,
            ),
          ),
        );
        await Promise.all(
          employeeToAdd.map((employeeId) =>
            this.serviceExtraEmployeeService.create(this.studio.id, {
              serviceExtraId: this.serviceExtra.id,
              employeeId: employeeId,
              price: this.serviceExtra.price,
              durationInMinutes: this.serviceExtra.durationInMinutes,
            }),
          ),
        );
      }

      this.form.markAsPristine();
      if (priceOrDurationChanged && applyToEmployees) {
        this.applyNewChangesToEmployees();
      } else {
        this.notification.showSaved();
      }
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  private async applyNewChangesToEmployees() {
    try {
      const hasPermission =
        await this.studioRolePermissionService.hasPermission(
          StudioPermission.EMPLOYEE_SERVICE_MANAGE,
        );
      if (!hasPermission) return;
      const price = this.form.get('price')?.value;
      const durationInMinutes = this.form.get('durationInMinutes')?.value;
      const changedServices: ServiceExtraEmployee[] =
        this.serviceExtraEmployees.map((v: ServiceExtraEmployee) => ({
          ...v,
          price: price,
          durationInMinutes: durationInMinutes,
        }));
      await this.serviceExtraEmployeeService.multiUpdate(
        this.studio.id,
        changedServices,
      );
      this.notification.showSaved();
    } catch (err: any) {
      this.notification.showHttpErrorResponse(err);
    }
  }
}
