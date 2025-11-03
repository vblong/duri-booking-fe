import { Component, inject, OnInit } from '@angular/core';
import { AppModule } from '../../../../../app.module';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Role } from '../../../../../models/role.model';
import { NotificationService } from '../../../../../services/notification.service';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { RoleService } from '../../../../../services/role.service';

@Component({
  selector: 'app-role-edit',
  imports: [AppModule],
  templateUrl: './role-edit.component.html',
  styleUrl: './role-edit.component.scss',
})
export class RoleEditComponent implements OnInit {
  private readonly dialogData = inject(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef);
  private readonly notification = inject(NotificationService);
  private readonly roleService = inject(RoleService);

  role!: Role;
  form!: FormGroup;
  createMode = false;
  public ngOnInit() {
    this.role = this.dialogData?.role;
    if (!this.role) this.createMode = true;
    this.createForm();
  }

  private createForm() {
    this.form = new FormGroup({
      id: new FormControl(this.role?.id ?? ''),
      name: new FormControl(this.role?.name ?? '', [
        Validators.required,
        Validators.minLength(1),
      ]),
      slug: new FormControl(this.role?.slug ?? ''),
      description: new FormControl(this.role?.description ?? ''),
      level: new FormControl(this.role?.level ?? 1, [
        Validators.required,
        Validators.min(1),
      ]),
      isSystem: new FormControl(this.role?.isSystem ?? false, [
        Validators.required,
      ]),
      default: new FormControl(this.role?.default ?? false, [
        Validators.required,
      ]),
    });
  }

  public async onSave() {
    try {
      if (this.createMode) {
        this.role = await this.roleService.create(this.form.value);
        this.notification.showSaved();
        this.dialogRef.close();
        return;
      }
      this.role = await this.roleService.update(this.form.value);
      this.form.markAsPristine();
      this.notification.showSaved();
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }
}
