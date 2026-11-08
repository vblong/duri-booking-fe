import { Component, effect, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogActions,
  MatDialogModule,
} from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatRadioModule } from '@angular/material/radio';
import { TranslocoPipe } from '@jsverse/transloco';
import { StudioRole } from '../../../../../models/studio-role-permission.model';
import { Studio } from '../../../../../models/studio.model';
import { NotificationService } from '../../../../../services/notification.service';
import {
  StudioEmployeeService,
  UserRelationship,
} from '../../../../../services/studio-employee.service';
import { StudioRolePermissionService } from '../../../../../services/studio-role-permission.service';
import { StudioStore } from '../../../../../services/studio.store';
import { HasPermissionDirective } from '../../../../../directives/has-permission.directive';
import { StudioPermission } from '../../../../../guards/studio-role-permission.list';

@Component({
  selector: 'app-employee-edit-role',
  imports: [
    MatIconModule,
    MatButtonModule,
    MatRadioModule,
    MatDialogActions,
    MatDialogModule,
    TranslocoPipe,
    FormsModule,
    HasPermissionDirective,
  ],
  templateUrl: './employee-edit-role.component.html',
  styleUrl: './employee-edit-role.component.scss',
})
export class EmployeeEditRoleComponent implements OnInit {
  StudioPermission = StudioPermission;
  private readonly dialogData = inject(MAT_DIALOG_DATA);
  private readonly studioRolePermissionService = inject(
    StudioRolePermissionService,
  );
  private readonly studioEmployeeService = inject(StudioEmployeeService);
  private readonly studioStore = inject(StudioStore);
  private readonly noti = inject(NotificationService);

  employee!: UserRelationship;
  studio!: Studio;
  studioRoles: StudioRole[] = [];
  selectedRole!: string;
  dirty = false;

  get employeeName() {
    if (this.employee?.relationShip?.alias?.length)
      return this.employee.relationShip.alias;
    return this.employee.name;
  }

  constructor() {
    effect(() => {
      const as = this.studioStore.getActive();
      if (as) {
        this.studio = as;
        this.loadRoles();
      }
    });
  }
  public ngOnInit(): void {
    this.employee = this.dialogData?.employee;
    if (this.employee.relationShip.studioRoleId?.length)
      this.selectedRole = this.employee.relationShip.studioRoleId;
  }

  private async loadRoles() {
    try {
      this.studioRoles =
        await this.studioRolePermissionService.getAllByStudioId(this.studio.id);
    } catch (err: any) {
      this.noti.showHttpErrorResponse(err);
    }
  }

  public async onSave() {
    try {
      if (this.selectedRole?.length) {
        await this.studioEmployeeService.changeRole(
          this.studio.id,
          this.employee.id,
          this.selectedRole,
        );
        this.studioRolePermissionService.invalidatePermissionCache(
          this.studio.id,
        );
        this.dirty = false;
        this.noti.showSaved();
      }
    } catch (err: any) {
      this.noti.showHttpErrorResponse(err);
    }
  }
}
