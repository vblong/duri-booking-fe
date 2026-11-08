import { Location } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  DestroyRef,
  inject,
  OnInit,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { combineLatest, Observable } from 'rxjs';
import { SYMBOL } from '../../../../../enum/symbol.enum';
import { ServiceEmployee } from '../../../../../models/service-employee.model';
import { Service } from '../../../../../models/service.model';
import { Studio } from '../../../../../models/studio.model';
import { NotificationService } from '../../../../../services/notification.service';
import { ServiceEmployeeService } from '../../../../../services/service-employee.service';
import { ServiceService } from '../../../../../services/service.service';
import { UserRelationship } from '../../../../../services/studio-employee.service';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { TranslocoModule } from '@jsverse/transloco';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { HasPermissionDirective } from '../../../../../directives/has-permission.directive';
import { StudioPermission } from '../../../../../guards/studio-role-permission.list';
import { StudioRolePermissionService } from '../../../../../services/studio-role-permission.service';
import { ColorFieldComponent } from '../../../../ui/color-field/color-field.component';
@Component({
  selector: 'app-service-edit',
  imports: [
    MatDialogModule,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    TranslocoModule,
    MatButtonModule,
    MatCheckboxModule,
    HasPermissionDirective,
    ColorFieldComponent,
  ],
  templateUrl: './service-edit.component.html',
  styleUrl: './service-edit.component.scss',
})
export class ServiceEditComponent implements OnInit {
  StudioPermission = StudioPermission;
  private readonly serviceService = inject(ServiceService);
  private readonly dialogData = inject(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef);
  private readonly notification = inject(NotificationService);
  public readonly location = inject(Location);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly serviceEmployeeService = inject(ServiceEmployeeService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly studioRolePermissionService = inject(
    StudioRolePermissionService,
  );

  SYMBOL = SYMBOL;

  studio!: Studio;
  form!: FormGroup;
  employeeForm!: FormGroup; // TODO deprecated (the feature is moved to another dialog)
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
        'vui-notification-warning',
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
      color: new FormControl<string | null>(null),
      applyColorToGroup: new FormControl(false),
      applyToEmployees: new FormControl(false),
    });
    this.employeeForm = new FormGroup({
      employees: new FormControl([...this.serviceEmployees]),
    });
    this.form.get('applyToEmployees')?.disable();
    this.form.get('applyColorToGroup')?.disable();
    this.form
      .get('color')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.form.get('applyColorToGroup')?.enable());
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

  private fillForm(): void {
    this.form.patchValue(this.service);
    this.form.updateValueAndValidity();
    this.cdr.detectChanges();
  }

  public isEmployeeAssigned(employeeId: string) {
    return this.serviceEmployees.find(
      (se) => se.employeeId === employeeId && se.serviceId === this.service.id,
    );
  }

  public onEmployeeChanged(employeeId: string, event: any) {
    const add = event.checked;
    let employeeControlValue: ServiceEmployee[] = this.employeeForm
      .get('employees')
      ?.getRawValue();
    const existed = employeeControlValue.find(
      (e) => e.employeeId === employeeId,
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
        (e) => e.employeeId !== employeeId,
      );
    }
    this.employeeForm.get('employees')?.patchValue(employeeControlValue);
    this.employeeForm.markAsDirty();
  }

  async onSave() {
    try {
      const priceOrDurationChanged =
        this.form.get('price')?.dirty ||
        this.form.get('durationInMinutes')?.dirty;
      const applyToEmployees =
        this.form.get('applyToEmployees')?.enabled &&
        this.form.get('applyToEmployees')?.value;

      if (this.form.dirty && !this.form.invalid) {
        await this.serviceService.update(this.studio.id, this.form.value);
      }
      const applyColorControl = this.form.get('applyColorToGroup');
      if (applyColorControl?.enabled && applyColorControl.value) {
        await this.applyColorToGroup(this.form.get('color')?.value ?? null);
        applyColorControl.setValue(false);
        applyColorControl.disable();
      }
      if (this.employeeForm.dirty && !this.employeeForm.invalid) {
        const originalEmployeeIds = new Set(
          this.serviceEmployees.map((se) => se.employeeId),
        );
        const updatedEmployes: ServiceEmployee[] =
          this.employeeForm.get('employees')?.value;
        const updatedEmployeesId = updatedEmployes.map((ue) => ue.employeeId);
        const employeeToRemove = this.serviceEmployees.filter(
          (se) => !updatedEmployeesId.includes(se.employeeId),
        );
        const employeeToAdd = updatedEmployeesId.filter(
          (id) => !originalEmployeeIds.has(id),
        );
        await Promise.all(
          employeeToRemove.map((e) =>
            this.serviceEmployeeService.delete(
              this.studio.id,
              this.service.id,
              e.employeeId,
            ),
          ),
        );
        await Promise.all(
          employeeToAdd.map((employeeId) =>
            this.serviceEmployeeService.create(this.studio.id, {
              serviceId: this.service.id,
              employeeId: employeeId,
              price: this.service.price,
              durationInMinutes: this.service.durationInMinutes,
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

  private async applyColorToGroup(color: string | null) {
    const siblings = await this.serviceService.getByServiceGroupId(
      this.studio.id,
      this.service.serviceGroupId,
    );
    const targets = siblings.filter(
      (s) => s.id !== this.service.id && (s.color ?? null) !== color,
    );
    await Promise.all(
      targets.map((s) => this.serviceService.update(this.studio.id, { ...s, color })),
    );
  }

  async applyNewChangesToEmployees() {
    try {
      const hasPermission =
        await this.studioRolePermissionService.hasPermission(
          StudioPermission.EMPLOYEE_SERVICE_MANAGE,
        );
      if (!hasPermission) return;
      const price = this.form.get('price')?.value;
      const durationInMinutes = this.form.get('durationInMinutes')?.value;
      const changedServices: ServiceEmployee[] = this.serviceEmployees.map(
        (v: ServiceEmployee) => ({
          ...v,
          price: price,
          durationInMinutes: durationInMinutes,
        }),
      );
      await this.serviceEmployeeService.multiUpdate(
        this.studio.id,
        changedServices,
      );
      this.notification.showSaved();
    } catch (err: any) {
      this.notification.showHttpErrorResponse(err);
    }
  }
}
