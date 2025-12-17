import { Component, inject, OnInit } from '@angular/core';
import { AppModule } from '../../../../../app.module';
import {
  StudioEmployeeService,
  UserRelationship,
} from '../../../../../services/studio-employee.service';
import { NotificationService } from '../../../../../services/notification.service';
import { MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs';

@Component({
  selector: 'app-employee-link-email',
  imports: [AppModule],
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
    return this.employee?.relationShip?.alias ?? this.employee?.name;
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
    const emailControl = this.form.get('email');
    const email = this.form.get('email')?.value;
    console.log(emailControl?.errors);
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
        this.form.get('email')?.value
      );
      this.notification.showSaved();
      this.form.markAsPristine();
      this.emailSent = true;
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }
}
