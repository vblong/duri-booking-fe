import { DialogRef } from '@angular/cdk/dialog';
import { Component, inject, OnInit } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { TableColumn } from '../../../../../models/tableColumn.model';
import { User } from '../../../../../models/user.model';
import { NotificationService } from '../../../../../services/notification.service';
import { StudioEmployeeService } from '../../../../../services/studio-employee.service';
import { StudioStore } from '../../../../../services/studio.store';
import { UserService } from '../../../../../services/user.service';
import { MatDialogModule } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'app-employee-add',
  imports: [
    MatDialogModule,
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatButtonModule,
    MatCheckboxModule,
    TranslocoPipe,
  ],
  templateUrl: './employee-add.component.html',
  styleUrl: './employee-add.component.scss',
})
export class EmployeeAddComponent implements OnInit {
  private readonly dialogRef = inject(DialogRef);
  private readonly userService = inject(UserService);
  private readonly studioEmployeeService = inject(StudioEmployeeService);
  private readonly notification = inject(NotificationService);
  private readonly studioStore = inject(StudioStore);

  placeholderForm!: FormGroup;
  emailExisted: boolean = false;
  users: User[] = [];
  displayedColumns: TableColumn[] = [
    { property: 'name', columnLabel: 'Common.Name', span: 4 },
    { property: 'email', columnLabel: 'User.Email', span: 5 },
    { property: 'actions', columnLabel: '', span: 3 },
  ];
  searchString = '';
  pageSize = 10;
  pageIndex = 1;

  get emptyEmail() {
    const emailControl = this.placeholderForm.get('email');
    if (!emailControl) {
      return true;
    }
    return !emailControl.value?.length;
  }

  public ngOnInit(): void {
    this.createPlaceholderForm();
    this.loadUsers();
  }

  private createPlaceholderForm() {
    const studio = this.studioStore.getActive();
    if (!studio) {
      this.notification.showError('Error extracting studio');
      return;
    }
    this.placeholderForm = new FormGroup({
      studioId: new FormControl(studio.id, [Validators.required]),
      name: new FormControl(null, [Validators.required]),
      email: new FormControl(null),
      alias: new FormControl(''),
      description: new FormControl(''),
      assignAllWorkingTimes: new FormControl(true, [Validators.required]),
      assignAllServices: new FormControl(true, [Validators.required]),
    });

    this.placeholderForm
      .get('email')
      ?.valueChanges.pipe(debounceTime(300), distinctUntilChanged())
      .subscribe(() => this.checkEmailExistance());
  }

  private async checkEmailExistance() {
    const email = this.placeholderForm.get('email')?.value;
    if (email?.length) {
      this.emailExisted = await this.studioEmployeeService.emailExisted(email);
    } else {
      this.emailExisted = false;
    }

    const nameFormControl = this.placeholderForm.get('name');
    if (!nameFormControl) return;
    if (this.emailExisted) {
      nameFormControl.disable();
      nameFormControl.setValidators([]);
    } else {
      nameFormControl.enable();
      nameFormControl.setValidators([Validators.required]);
    }
    nameFormControl.updateValueAndValidity();
    this.placeholderForm.updateValueAndValidity();
  }

  private async loadUsers() {
    this.users = await this.userService.getUsers(
      { name: this.searchString },
      this.pageSize,
      this.pageIndex,
    );
  }

  public async onAdd(userId: string) {
    try {
      const studio = this.studioStore.getActive();
      if (!studio) {
        this.notification.showNotFoundError();
        return;
      }
      await this.studioEmployeeService.addEmployee(studio.id, userId, '', '');
      this.notification.showSaved();
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  public async onAddPlaceholder() {
    try {
      await this.studioEmployeeService.addPlaceholderEmployee(
        this.placeholderForm.value,
      );
      this.notification.showSaved();
      this.dialogRef.close();
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }
}
