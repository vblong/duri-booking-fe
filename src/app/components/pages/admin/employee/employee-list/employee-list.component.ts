import { Component, DestroyRef, effect, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatDialog } from '@angular/material/dialog';
import { StudioEmployeeRole } from '../../../../../models/studio-employee.model';
import { Studio } from '../../../../../models/studio.model';
import { SubscriptionUser } from '../../../../../models/subscription-user.model';
import { TableColumn } from '../../../../../models/tableColumn.model';
import { AuthService } from '../../../../../services/auth.service';
import { NotificationService } from '../../../../../services/notification.service';
import {
  StudioEmployeeService,
  UserRelationship,
} from '../../../../../services/studio-employee.service';
import { StudioEmployeeStore } from '../../../../../services/studio-employee.store';
import { StudioStore } from '../../../../../services/studio.store';
import { SubscriptionUserService } from '../../../../../services/subscription-user.service';
import { ConfirmationDialogComponent } from '../../../../ui/dialogs/confirmation/confirmation-dialog.component';
import { EmployeeAddComponent } from '../employee-add/employee-add.component';
import { EmployeeEditServicesComponent } from '../employee-edit-services/employee-edit-services.component';
import { EmployeeEditWorkingTimeComponent } from '../employee-edit-working-time/employee-edit-working-time.component';
import { EmployeeEditComponent } from '../employee-edit/employee-edit.component';
import { EmployeeLinkEmailComponent } from '../employee-link-email/employee-link-email.component';
import { EmployeeEditNotificationsComponent } from './employee-edit-notifications/employee-edit-notifications.component';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { TranslocoPipe } from '@jsverse/transloco';
import { RouterModule } from '@angular/router';
import { DeviceService } from '../../../../../services/device.service';
import { AsyncPipe } from '@angular/common';
import { EmployeeEditImagesComponent } from '../employee-edit-images/employee-edit-images.component';
import { EmployeeEditRoleComponent } from '../employee-edit-role/employee-edit-role.component';
import { StudioRolePermissionService } from '../../../../../services/studio-role-permission.service';
import { StudioRole } from '../../../../../models/studio-role-permission.model';
import { StudioPermission } from '../../../../../guards/studio-role-permission.list';
import { HasPermissionDirective } from '../../../../../directives/has-permission.directive';
import { MatChipsModule } from '@angular/material/chips';

@Component({
  selector: 'app-employee-list',
  imports: [
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    TranslocoPipe,
    RouterModule,
    AsyncPipe,
    MatChipsModule,
    HasPermissionDirective,
  ],
  templateUrl: './employee-list.component.html',
  styleUrl: './employee-list.component.scss',
})
export class EmployeeListComponent implements OnInit {
  StudioPermission = StudioPermission;
  private readonly studioEmployeeService = inject(StudioEmployeeService);
  private readonly studioRolePermissionService = inject(
    StudioRolePermissionService,
  );
  private readonly studioStore = inject(StudioStore);
  private readonly notification = inject(NotificationService);
  private readonly matDialog = inject(MatDialog);
  protected readonly studioEmployeeStore = inject(StudioEmployeeStore);
  private readonly subscriptionUserService = inject(SubscriptionUserService);
  private readonly authService = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly deviceService = inject(DeviceService);

  mobile$ = this.deviceService.isMobile$;
  loggedInId: string = '';
  studio!: Studio;
  selectedEmployeeId = '';
  employees: UserRelationship[] = [];
  studioRoles: StudioRole[] = [];
  currentPlan!: SubscriptionUser;

  displayedColumns: TableColumn[] = [
    { property: 'name', columnLabel: 'Common.Name', span: 4 },
    { property: 'alias', columnLabel: 'Common.Nickname', span: 4 },
    {
      property: 'role',
      columnLabel: 'Administration.Team.Role.Title',
      span: 3,
    },
    { property: 'actions', columnLabel: '', span: 1 },
  ];

  get selectedEmployee() {
    return this.employees.find((e) => e.id === this.selectedEmployeeId);
  }

  get isSelectedEmployeeNoEmail() {
    return (this.selectedEmployee?.email?.length ?? 0) === 0;
  }

  get selectedEmployeeOwner() {
    return (
      this.employees.find((e) => e.id === this.selectedEmployeeId)?.relationShip
        .role === StudioEmployeeRole.owner
    );
  }

  get maxEmployees() {
    const features = JSON.parse(this.currentPlan?.plan?.features ?? '{}');
    return features?.maxEmployees ?? 0;
  }

  get maxEmployeeExceeded() {
    return this.employees.length >= this.maxEmployees;
  }

  constructor() {
    effect(() => {
      const as = this.studioStore.getActive();
      if (as) {
        this.studio = as;
        this.loadEmployees();
        this.loadStudioRoles();
      }
    });
  }
  public ngOnInit(): void {
    this.authService.user$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((u) => {
        if (u) this.loggedInId = u.id;
      });
    this.loadPlan();
  }

  private async loadEmployees() {
    this.employees = await this.studioEmployeeService.getByStudioId(
      this.studio.id,
    );
  }

  private async loadPlan() {
    const allPlans = await this.subscriptionUserService.getMyPlans();
    if (allPlans.length) this.currentPlan = allPlans[0];
  }

  private async loadStudioRoles() {
    if (
      await this.studioRolePermissionService.hasPermission(
        StudioPermission.EMPLOYEE_ROLE_READ,
      )
    ) {
      try {
        this.studioRoles =
          await this.studioRolePermissionService.getAllByStudioId(
            this.studio.id,
          );
      } catch (err: any) {
        this.notification.showHttpErrorResponse(err);
      }
    }
  }

  // TODO Role Permission release:
  public canManageEmployee(
    employeeId: string,
    allowManageSelf: boolean,
  ): boolean {
    const theEmployee = this.employees.find((e) => e.id === employeeId);
    if (!theEmployee) return false;

    // Can't manage self
    if (!allowManageSelf && this.loggedInId === theEmployee.id) return false;

    const currentRole = this.studioEmployeeStore.currentRole();

    // Employee && observer can't manage other employee
    if (
      [StudioEmployeeRole.employee, StudioEmployeeRole.observer].includes(
        currentRole,
      )
    )
      return false;
    // Manager can't manage owner and other managers
    if (
      currentRole === StudioEmployeeRole.manager &&
      [StudioEmployeeRole.owner].includes(theEmployee.relationShip.role)
    )
      return false;
    // Otherwise you can
    return true;
  }

  public onAdd() {
    const dialog = this.matDialog.open(EmployeeAddComponent, {
      width: '80vw',
      height: 'auto',
      data: {},
    });
    dialog.afterClosed().subscribe(() => this.loadEmployees());
  }

  public onEdit(employeeId: string) {
    const d = this.matDialog.open(EmployeeEditComponent, {
      data: {
        employee: this.employees.find((e) => e.id === employeeId),
      },
      width: '90vw',
      maxWidth: '100vw',
    });
    d.afterClosed().subscribe(() => this.loadEmployees());
  }

  public onEditImages(employeeId: string) {
    this.matDialog.open(EmployeeEditImagesComponent, {
      data: {
        employee: this.employees.find((e) => e.id === employeeId),
      },
      width: '95vw',
      height: '80vh',
    });
  }

  public onEditWorkingTime(employeeId: string) {
    const d = this.matDialog.open(EmployeeEditWorkingTimeComponent, {
      data: {
        employee: this.employees.find((e) => e.id === employeeId),
      },
      width: '95vw',
      height: '80vh',
    });
    d.afterClosed().subscribe(() => this.loadEmployees());
  }

  public onEditServices(employeeId: string) {
    const d = this.matDialog.open(EmployeeEditServicesComponent, {
      width: '95vw',
      height: 'auto',
      data: {
        employee: this.employees.find((e) => e.id === employeeId),
      },
    });
    d.afterClosed().subscribe(() => this.loadEmployees());
  }

  public onRemoveEmployee(employeeId: string) {
    const d = this.matDialog.open(ConfirmationDialogComponent, {
      data: {
        title: 'Administration.Team.Remove',
        description: 'Administration.Team.RemoveDescription',
      },
    });
    const employeeInEdit = this.employees.find((e) => e.id === employeeId);
    d.afterClosed().subscribe(async (result: boolean) => {
      if (result && employeeInEdit) {
        try {
          await this.studioEmployeeService.removeEmployee(
            employeeInEdit?.relationShip.studioId,
            employeeInEdit?.relationShip.employeeId,
          );
          this.notification.showDeleted();
          this.loadEmployees();
        } catch (err) {
          this.notification.showHttpErrorResponse(err);
        }
      }
    });
  }

  public onLinkEmail(employeeId: string) {
    const d = this.matDialog.open(EmployeeLinkEmailComponent, {
      width: '80vw',
      height: 'auto',
      data: {
        employee: this.employees.find((e) => e.id === employeeId),
      },
    });
    d.afterClosed().subscribe(() => this.loadEmployees());
  }

  public async onDelete(ur: UserRelationship) {
    try {
      const relationshipId = ur.relationShip.id;
      await this.studioEmployeeService.deleteRelationship(relationshipId);
      this.notification.showDeleted();
      this.loadEmployees();
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  protected onManageNotifications() {
    this.matDialog.open(EmployeeEditNotificationsComponent, {
      data: {
        employee: this.selectedEmployee,
      },
      width: '80vw',
    });
  }

  protected onEditRole(employeeId: string) {
    this.matDialog.open(EmployeeEditRoleComponent, {
      data: {
        employee: this.employees.find((e) => e.id === employeeId),
      },
    });
  }

  protected getEmployeeRole(employeeId: string) {
    const employee = this.employees.find((e) => e.id === employeeId);
    const role = this.studioRoles.find(
      (e) => e.id === employee?.relationShip.studioRoleId,
    );
    return role?.name ?? '';
  }

  protected isOwner(employeeId: string) {
    return this.studio?.createdBy === employeeId;
  }
}
