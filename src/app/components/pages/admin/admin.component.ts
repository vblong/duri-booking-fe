import {
  AfterViewInit,
  Component,
  DestroyRef,
  effect,
  inject,
  OnInit,
} from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { combineLatest } from 'rxjs';
import { AppModule } from '../../../app.module';
import { StudioEmployeeRole } from '../../../models/studio-employee.model';
import { AuthService } from '../../../services/auth.service';
import { DeviceService } from '../../../services/device.service';
import { StudioEmployeeService } from '../../../services/studio-employee.service';
import { StudioEmployeeStore } from '../../../services/studio-employee.store';
import { StudioStore } from '../../../services/studio.store';
import { SystemStore } from '../../../services/system.store';
import { BasePageComponent } from '../../ui/base-page/base-page.component';
import { NavigationItem } from '../../../models/navigation-item.model';
import { Studio } from '../../../models/studio.model';
import { environment } from '../../../../environments/environment';
import { Clipboard } from '@angular/cdk/clipboard';
import { NotificationService } from '../../../services/notification.service';
import { NoStudioComponent } from './no-studio/no-studio.component';
import { StudioPermission } from '../../../guards/studio-role-permission.list';

@Component({
  selector: 'app-admin',
  imports: [AppModule, BasePageComponent, NoStudioComponent],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.scss',
})
export class AdminComponent implements OnInit, AfterViewInit {
  private readonly systemStore = inject(SystemStore);
  private readonly studioStore = inject(StudioStore);
  private readonly studioEmployeeService = inject(StudioEmployeeService);
  private readonly studioEmployeeStore = inject(StudioEmployeeStore);
  private readonly router = inject(Router);
  private readonly deviceService = inject(DeviceService);
  private readonly authService = inject(AuthService);
  private readonly clipboard = inject(Clipboard);
  private readonly notification = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);

  studioEmployees$ = toObservable(this.studioEmployeeStore.employees);
  navItems: NavigationItem[] = [];
  studio!: Studio;

  constructor() {
    effect(() => {
      const activeStudio = this.studioStore.getActive();
      if (activeStudio) {
        this.studio = activeStudio;
        this.loadEmployees();
      } else {
        this.router.navigateByUrl('/admin/no-studio');
      }
      this.buildNavItems();
    });
  }

  public ngOnInit(): void {
    combineLatest([this.studioEmployees$, this.authService.user$])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(([studioEmployees, user]) => {
        if (studioEmployees.length && user) {
          const currentRelationship = studioEmployees.find(
            (e) => e.id === user.id,
          );
          const role = currentRelationship?.relationShip.role;
          this.studioEmployeeStore.setCurrentRole(
            StudioEmployeeRole[role as keyof typeof StudioEmployeeRole],
          );
        }
      });
  }

  public ngAfterViewInit(): void {
    this.deviceService.isMobile$.subscribe((isMobile) => {
      this.systemStore.setSidebarOpen(!isMobile);
    });
  }

  private async loadEmployees() {
    const activeStudio = this.studioStore.getActive();
    if (activeStudio) {
      await this.studioEmployeeService.getByStudioId(activeStudio.id);
    }
  }

  private buildNavItems() {
    if (this.studio)
      this.navItems = [
        {
          icon: 'storefront',
          iconType: 'material',
          label: 'Administration.Store.NavLabel',
          link: '/admin/studio',
          active: false,
          expandChildren: false,
          scope: [StudioEmployeeRole.manager, StudioEmployeeRole.owner],
          studioPermissions: [StudioPermission.STUDIO_READ],
        },
        {
          icon: 'event',
          iconType: 'material',
          label: 'Administration.Booking.NavLabel',
          link: '/admin/booking',
          active: false,
          expandChildren: false,
          scope: [
            StudioEmployeeRole.manager,
            StudioEmployeeRole.owner,
            StudioEmployeeRole.employee,
          ],
          studioPermissions: [StudioPermission.BOOKING_READ],
        },
        {
          icon: 'nail',
          iconType: 'custom',
          label: 'Administration.Service.NavLabel',
          link: '/admin/service-catalog',
          active: false,
          expandChildren: false,
          scope: [StudioEmployeeRole.manager, StudioEmployeeRole.owner],
          studioPermissions: [StudioPermission.SERVICE_READ],
        },
        {
          icon: 'groups',
          iconType: 'material',
          label: 'Administration.Team.NavLabel',
          link: '/admin/employees',
          active: false,
          expandChildren: false,
          scope: [
            StudioEmployeeRole.manager,
            StudioEmployeeRole.owner,
            StudioEmployeeRole.employee,
          ],
          studioPermissions: [StudioPermission.EMPLOYEE_INFO_READ],
          // TODO Role Permission release:
          // Uncomment the whole children array below
          children: [
            {
              icon: 'security',
              iconType: 'material',
              label: 'Administration.Team.RolePermission.NavLabel',
              link: '/admin/employees/role-permission',
              active: false,
              expandChildren: false,
              scope: [StudioEmployeeRole.manager, StudioEmployeeRole.owner],
              studioPermissions: [
                StudioPermission.EMPLOYEE_ROLE_PERMISSION_READ,
              ],
            },
          ],
        },
        {
          icon: 'contact_phone',
          iconType: 'material',
          label: 'Administration.Customer.NavLabel',
          link: '/admin/customers',
          active: false,
          expandChildren: false,
          scope: [StudioEmployeeRole.manager, StudioEmployeeRole.owner],
          studioPermissions: [StudioPermission.CUSTOMER_BASIC_READ],
          children: [
            {
              icon: 'label',
              iconType: 'material',
              label: 'Administration.Customer.Tags.NavLabel',
              link: '/admin/customers/tags',
              active: false,
              expandChildren: false,
              scope: [StudioEmployeeRole.manager, StudioEmployeeRole.owner],
              studioPermissions: [StudioPermission.CUSTOMER_TAG_READ],
            },
          ],
        },
        {
          icon: 'auto_graph',
          iconType: 'material',
          label: 'Administration.Analytics.Report.Title',
          link: '/admin/analytics',
          active: false,
          expandChildren: false,
          scope: [StudioEmployeeRole.manager, StudioEmployeeRole.owner],
          studioPermissions: [StudioPermission.ANALYTICS_READ],
          children: [
            {
              icon: 'download',
              iconType: 'material',
              label: 'Administration.Analytics.Report.Export',
              active: false,
              expandChildren: true,
              scope: [StudioEmployeeRole.manager, StudioEmployeeRole.owner],
              link: '/admin/analytics/export',
              studioPermissions: [StudioPermission.ANALYTICS_EXPORT],
            },
          ],
        },
        {
          icon: 'inventory_2',
          iconType: 'material',
          label: 'Administration.Resource.NavLabel',
          link: '/admin/resource',
          active: false,
          expandChildren: false,
          scope: [StudioEmployeeRole.manager, StudioEmployeeRole.owner],
          studioPermissions: [StudioPermission.RESOURCE_READ],
        },
        {
          icon: 'link',
          iconType: 'material',
          label: 'Administration.BookingLink',
          link: `/place/${this.studio.handle}`,
          active: false,
          expandChildren: false,
          scope: [
            StudioEmployeeRole.manager,
            StudioEmployeeRole.owner,
            StudioEmployeeRole.employee,
            StudioEmployeeRole.observer,
          ],
          studioPermissions: [],
          rightButton: {
            click: this.handleCopyLink.bind(this),
            icon: 'content_copy',
            tooltip: 'copy',
          },
        },
      ];
    else {
      // @ TODO this is just to trigger the left nav bar to display when there is no studio is assigned to the user
      // in this case, the no-studio should show and a dropdown on the left should show the dropdown without any studio and a button "New store"
      this.navItems = [
        {
          icon: 'storefront',
          iconType: 'material',
          label: 'Store setting',
          link: '/admin/studio',
          active: false,
          expandChildren: false,
          scope: [StudioEmployeeRole.manager, StudioEmployeeRole.owner],
          studioPermissions: [],
        },
      ];
    }
  }

  private handleCopyLink() {
    if (this.studio.handle?.length) {
      const link = `${environment.url}place/${this.studio.handle}`;
      this.clipboard.copy(link);
      this.notification.show('Common.Copied');
    }
  }
}
