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
import { StudioPermission } from '../../../../../guards/studio-role-permission.list';
import { HasPermissionDirective } from '../../../../../directives/has-permission.directive';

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
    HasPermissionDirective,
  ],
  templateUrl: './employee-edit.component.html',
  styleUrl: './employee-edit.component.scss',
})
export class EmployeeEditComponent implements OnInit {
  StudioEmployeeRole = StudioEmployeeRole;
  StudioPermission = StudioPermission;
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
    console.log('the employee', this.employee);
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
      role: new FormControl(['']),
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
        this.form.value.alias,
        this.form.value.description,
      );
      this.notification.showSaved();
      this.form.markAsPristine();
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }
}
