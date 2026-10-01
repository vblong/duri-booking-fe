import { Component, DestroyRef, effect, inject } from '@angular/core';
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
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { TranslocoPipe } from '@jsverse/transloco';
import { Studio } from '../../../../../../models/studio.model';
import { NotificationService } from '../../../../../../services/notification.service';
import { StudioRolePermissionService } from '../../../../../../services/studio-role-permission.service';
import { StudioStore } from '../../../../../../services/studio.store';
import { MatCheckboxModule } from '@angular/material/checkbox';

@Component({
  selector: 'app-role-create-edit-dialog',
  imports: [
    MatDialogModule,
    TranslocoPipe,
    MatButtonModule,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatCheckboxModule,
  ],
  templateUrl: './role-create-edit-dialog.component.html',
  styleUrl: './role-create-edit-dialog.component.scss',
})
export class RoleCreateEditDialogComponent {
  private readonly dialogData = inject(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef);
  private readonly noti = inject(NotificationService);
  private readonly studioRolePermissionService = inject(
    StudioRolePermissionService,
  );
  private readonly studioStore = inject(StudioStore);
  private readonly destroyRef = inject(DestroyRef);

  studio!: Studio;
  editMode = false;

  form!: FormGroup;

  constructor() {
    effect(() => {
      const as = this.studioStore.getActive();
      if (as) {
        this.studio = as;
        this.createForm();
      }
    });
  }

  private createForm() {
    this.form = new FormGroup({
      name: new FormControl(null, [Validators.required]),
      slug: new FormControl(''),
      description: new FormControl(''),
      isDefault: new FormControl(false),
      studioId: new FormControl(this.studio.id, [Validators.required]),
    });
  }

  public async onSave() {
    try {
      await this.studioRolePermissionService.create(this.form.value);
      this.noti.showSaved();
      this.dialogRef.close();
    } catch (err: any) {
      this.noti.showHttpErrorResponse(err);
    }
  }
}
