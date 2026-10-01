import { Component, effect, inject } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatTabsModule } from '@angular/material/tabs';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { StudioRole } from '../../../../../../models/studio-role-permission.model';
import { Studio } from '../../../../../../models/studio.model';
import { NotificationService } from '../../../../../../services/notification.service';
import { StudioRolePermissionService } from '../../../../../../services/studio-role-permission.service';
import { StudioStore } from '../../../../../../services/studio.store';
import { DeleteConfirmationDialogComponent } from '../../../../../ui/dialogs/delete-confirmation-dialog/delete-confirmation-dialog.component';
import { RolePermissionsDetailsComponent } from './role-permissions-details/role-permissions-details.component';

@Component({
  selector: 'app-role-details',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatCheckboxModule,
    MatTabsModule,
    TranslocoPipe,
    RolePermissionsDetailsComponent,
  ],
  templateUrl: './role-details.component.html',
  styleUrl: './role-details.component.scss',
})
export class RoleDetailsComponent {
  private readonly studioRolePermissionService = inject(
    StudioRolePermissionService,
  );
  private readonly studioStore = inject(StudioStore);
  private readonly noti = inject(NotificationService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly matDialog = inject(MatDialog);

  studioRoleId!: string;
  studio!: Studio;
  studioRole!: StudioRole;
  form!: FormGroup;

  constructor() {
    effect(() => {
      const as = this.studioStore.getActive();
      if (as) {
        this.studio = as;
        this.loadData();
      }
    });
  }

  private async loadData() {
    try {
      if (this.route.snapshot.paramMap.has('id')) {
        const studioRoleId = this.route.snapshot.paramMap.get('id');
        if (studioRoleId) {
          this.studioRole = await this.studioRolePermissionService.getById(
            this.studio.id,
            studioRoleId,
          );
          console.log(this.studioRole);
          this.createForm();
        } else {
          this.noti.showNotFoundError();
        }
      }
    } catch (err: any) {
      this.noti.showHttpErrorResponse(err);
    }
  }

  private createForm() {
    this.form = new FormGroup({
      id: new FormControl(null, [Validators.required]),
      name: new FormControl(null, [Validators.required]),
      slug: new FormControl(''),
      description: new FormControl(''),
      isDefault: new FormControl(false),
      studioId: new FormControl(this.studio.id, [Validators.required]),
    });

    this.form.patchValue(this.studioRole);
  }

  protected async onSave() {
    try {
      this.studioRole = await this.studioRolePermissionService.update(
        this.form.value,
      );
      this.noti.showSaved();
    } catch (err: any) {
      this.noti.showHttpErrorResponse(err);
    }
  }

  protected async onDelete() {
    const d = this.matDialog.open(DeleteConfirmationDialogComponent);
    d.afterClosed().subscribe(async (result: boolean) => {
      try {
        if (result) {
          await this.studioRolePermissionService.delete(this.studioRole);
          this.noti.showDeleted();
          this.router.navigate(['/admin/employees/role-permission']);
        }
      } catch (err: any) {
        this.noti.showHttpErrorResponse(err);
      }
    });
  }
}
