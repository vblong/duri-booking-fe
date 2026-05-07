import { Component, inject, OnInit } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogModule,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { TranslocoPipe } from '@jsverse/transloco';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { NotificationService } from '../../../../../services/notification.service';
import {
  StudioEmployeeService,
  UserRelationship,
} from '../../../../../services/studio-employee.service';

@Component({
  selector: 'app-employee-link-email',
  imports: [
    MatDialogModule,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
    TranslocoPipe,
  ],
  templateUrl: './employee-link-email.component.html',
  styleUrl: './employee-link-email.component.scss',
})
export class EmployeeLinkEmailComponent implements OnInit {
  private readonly dialogData = inject(MAT_DIALOG_DATA);
  private readonly matDialog = inject(MatDialog);
  private readonly notification = inject(NotificationService);
  private readonly studioEmployeeService = inject(StudioEmployeeService);

  emailSent: boolean = false;
  employee!: UserRelationship;
  form!: FormGroup;
  emailExisted: boolean = false;

  get emptyEmail() {
    const emailControl = this.form.get('email');
    if (!emailControl) {
      return true;
    }
    return !emailControl.value?.length;
  }

  get employeeName() {
    return this.employee?.relationShip?.alias || this.employee?.name;
  }

  public ngOnInit(): void {
    this.employee = this.dialogData?.employee;
    this.createForm();
  }

  private createForm() {
    this.form = new FormGroup({
      email: new FormControl(null, [Validators.required, Validators.email]),
    });

    this.form
      .get('email')
      ?.valueChanges.pipe(debounceTime(300), distinctUntilChanged())
      .subscribe(() => this.checkEmailExistance());
  }

  private async checkEmailExistance() {
    const email = this.form.get('email')?.value;
    if (email?.length) {
      this.emailExisted = await this.studioEmployeeService.emailExisted(email);
    } else {
      this.emailExisted = false;
    }
  }

  public async onSave() {
    try {
      await this.studioEmployeeService.linkEmail(
        this.employee.relationShip.id,
        this.form.get('email')?.value,
      );
      this.notification.showSaved();
      this.form.markAsPristine();
      this.emailSent = true;
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }
}
