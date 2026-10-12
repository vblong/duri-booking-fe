import { AfterViewInit, Component, inject } from '@angular/core';
import { AppModule } from '../../../app.module';
import { BasePageComponent } from '../../ui/base-page/base-page.component';
import { NavigationItem } from '../../../models/navigation-item.model';
import { DeviceService } from '../../../services/device.service';
import { SystemStore } from '../../../services/system.store';

@Component({
  selector: 'app-user-profile',
  imports: [AppModule, BasePageComponent],
  templateUrl: './user-profile.component.html',
  styleUrl: './user-profile.component.scss',
})
export class UserProfileComponent implements AfterViewInit {
  private readonly systemStore = inject(SystemStore);
  private readonly deviceService = inject(DeviceService);
  navItems: NavigationItem[] = [
    {
      icon: 'info',
      iconType: 'material',
      label: 'Profile.NavLabel',
      active: false,
      expandChildren: false,
      link: '/user-profile/info',
      studioPermissions: [],
    },
    {
      icon: 'today',
      iconType: 'material',
      label: 'Profile.Bookings.NavLabel',
      active: false,
      expandChildren: false,
      link: '/user-profile/bookings',
      studioPermissions: [],
    },
    {
      icon: 'key',
      iconType: 'material',
      label: 'Profile.ChangePassword.NavLabel',
      active: false,
      expandChildren: false,
      link: '/user-profile/change-password',
      studioPermissions: [],
    },
    {
      icon: 'subscription_plan',
      iconType: 'custom',
      label: 'Profile.Billing.NavLabel',
      active: false,
      expandChildren: false,
      link: '/user-profile/subscription',
      studioPermissions: [],
    },
    {
      icon: 'notifications',
      iconType: 'material',
      label: 'Profile.Notification.NavLabel',
      active: false,
      expandChildren: false,
      link: '/user-profile/notifications',
      studioPermissions: [],
    },
  ];

  public ngAfterViewInit(): void {
    this.deviceService.isMobile$.subscribe((isMobile) => {
      this.systemStore.setSidebarOpen(!isMobile);
    });
  }
}
