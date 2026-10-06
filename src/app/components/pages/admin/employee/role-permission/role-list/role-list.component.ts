import { Component, DestroyRef, effect, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { HasPermissionDirective } from '../../../../../../directives/has-permission.directive';
import { StudioRole } from '../../../../../../models/studio-role-permission.model';
import { Studio } from '../../../../../../models/studio.model';
import { TableColumn } from '../../../../../../models/tableColumn.model';
import { DeviceService } from '../../../../../../services/device.service';
import { NotificationService } from '../../../../../../services/notification.service';
import { StudioRolePermissionService } from '../../../../../../services/studio-role-permission.service';
import { StudioStore } from '../../../../../../services/studio.store';
import { RoleCreateEditDialogComponent } from '../role-create-edit-dialog/role-create-edit-dialog.component';
import { StudioPermission } from '../../../../../../guards/studio-role-permission.list';

@Component({
  selector: 'app-role-list',
  imports: [
    MatIconModule,
    MatButtonModule,
    TranslocoPipe,
    MatChipsModule,
    HasPermissionDirective,
  ],
  templateUrl: './role-list.component.html',
  styleUrl: './role-list.component.scss',
})
export class RoleListComponent implements OnInit {
  StudioPermission = StudioPermission;
  private readonly studioRolePermissionService = inject(
    StudioRolePermissionService,
  );
  private readonly studioStore = inject(StudioStore);
  private readonly noti = inject(NotificationService);
  private readonly deviceService = inject(DeviceService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly matDialog = inject(MatDialog);
  private readonly router = inject(Router);

  mobile$ = this.deviceService.isMobile$;

  studio!: Studio;
  studioRoles: StudioRole[] = [];
  tableColumns: TableColumn[] = [];
  constructor() {
    effect(() => {
      const studio = this.studioStore.getActive();
      if (studio) {
        this.studio = studio;
        this.loadData();
      }
    });
  }

  public ngOnInit(): void {
    this.mobile$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((isMobile: boolean) => this.buildTableHeaders(isMobile));
  }

  private buildTableHeaders(isMobile: boolean) {
    this.tableColumns = [
      { property: 'name', columnLabel: 'Common.Name', span: isMobile ? 3 : 1 },
      {
        property: 'slug',
        columnLabel: 'Administration.Store.Settings.BasicSettings.Slug',
        span: isMobile ? 0 : 1,
      },
      {
        property: 'description',
        columnLabel: 'Common.Description',
        span: isMobile ? 0 : 3,
      },
      {
        property: 'isDefault',
        columnLabel: 'Common.Default',
        span: isMobile ? 3 : 1,
      },
      {
        property: 'isSystem',
        columnLabel: 'Common.System',
        span: isMobile ? 3 : 1,
      },
      {
        property: 'permissions',
        columnLabel: 'Administration.Team.RolePermission.Permissions',
        span: isMobile ? 0 : 4,
      },
      { property: 'actions', columnLabel: '', span: isMobile ? 3 : 1 },
    ];
  }

  private async loadData() {
    try {
      this.studioRoles =
        await this.studioRolePermissionService.getAllByStudioId(this.studio.id);
      console.log('studio roles = ', this.studioRoles);
    } catch (err: any) {
      this.noti.showHttpErrorResponse(err);
    }
  }

  public onClicked(roleId: string) {
    this.router.navigate(['/admin/employees/role-permission', roleId]);
  }

  public onAdd() {
    const d = this.matDialog.open(RoleCreateEditDialogComponent);
    d.afterClosed().subscribe(() => this.loadData());
  }
}
