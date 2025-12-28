import {
  AfterViewInit,
  Component,
  effect,
  inject,
  OnInit,
} from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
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

@Component({
  selector: 'app-admin',
  imports: [AppModule, BasePageComponent],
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

  studioEmployees$ = toObservable(this.studioEmployeeStore.employees);
  navItems: NavigationItem[] = [];
  studio!: Studio;

  constructor() {
    effect(() => {
      const activeStudio = this.studioStore.getActive();
      if (!activeStudio) this.router.navigateByUrl('/admin/no-studio');
      this.studio = activeStudio as Studio;
      this.buildNavItems();
      this.loadEmployees();
    });
  }

  public ngOnInit(): void {
    combineLatest([this.studioEmployees$, this.authService.user$]).subscribe(
      ([studioEmployees, user]) => {
        if (studioEmployees.length && user) {
          const currentRelationship = studioEmployees.find(
            (e) => e.id === user.id
          );
          const role = currentRelationship?.relationShip.role;
          this.studioEmployeeStore.setCurrentRole(
            StudioEmployeeRole[role as keyof typeof StudioEmployeeRole]
          );
        }
      }
    );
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
    this.navItems = [
      {
        icon: 'storefront',
        iconType: 'material',
        label: 'Studio setting',
        link: '/admin/studio',
        active: false,
        scope: [StudioEmployeeRole.manager, StudioEmployeeRole.owner],
      },
      {
        icon: 'event',
        iconType: 'material',
        label: 'Bookings',
        link: '/admin/booking',
        active: false,
        scope: [
          StudioEmployeeRole.manager,
          StudioEmployeeRole.owner,
          StudioEmployeeRole.employee,
        ],
      },
      {
        icon: 'nail',
        iconType: 'custom',
        label: 'Services',
        link: '/admin/service-catalog',
        active: false,
        scope: [StudioEmployeeRole.manager, StudioEmployeeRole.owner],
      },
      {
        icon: 'groups',
        iconType: 'material',
        label: 'Team',
        link: '/admin/employees',
        active: false,
        scope: [
          StudioEmployeeRole.manager,
          StudioEmployeeRole.owner,
          StudioEmployeeRole.employee,
        ],
      },
      {
        icon: 'link',
        iconType: 'material',
        label: 'Booking link',
        link: `/place/${this.studio.handle}`,
        active: false,
        scope: [
          StudioEmployeeRole.manager,
          StudioEmployeeRole.owner,
          StudioEmployeeRole.employee,
          StudioEmployeeRole.observer,
        ],
        rightButton: {
          click: this.handleCopyLink.bind(this),
          icon: 'content_copy',
          tooltip: 'copy',
        },
      },
    ];
  }

  private handleCopyLink() {
    if (this.studio.handle?.length) {
      const link = `${environment.url}place/${this.studio.handle}`;
      this.clipboard.copy(link);
      this.notification.show('Copied');
    }
  }

  public onNavigate(item: NavigationItem) {
    console.log("let's navigate to", item);
  }
}
