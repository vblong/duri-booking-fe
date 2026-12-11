import { Component, inject } from '@angular/core';
import { AppModule } from '../../../app.module';
import { NavigationItem } from '../../../models/navigation-item.model';
import { DeviceService } from '../../../services/device.service';
import { SystemStore } from '../../../services/system.store';
import { BasePageComponent } from '../../ui/base-page/base-page.component';

@Component({
  selector: 'app-settings',
  imports: [AppModule, BasePageComponent],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.scss',
})
export class SettingsComponent {
  systemStore = inject(SystemStore);

  deviceService = inject(DeviceService);
  navItems: NavigationItem[] = [
    {
      icon: 'storefront',
      iconType: 'material',
      label: 'Sysadmin.Store.NavLabel',
      link: '/settings/studio',
      active: false,
      expandChildren: false,
      studioPermissions: [],
    },
    {
      icon: 'payment',
      iconType: 'material',
      label: 'Sysadmin.Payment.NavLabel',
      link: '/settings/payment',
      active: false,
      expandChildren: false,
      studioPermissions: [],
    },
    {
      icon: 'people',
      iconType: 'material',
      label: 'Sysadmin.User.NavLabel',
      link: '/settings/users',
      active: false,
      expandChildren: false,
      studioPermissions: [],
    },
    {
      icon: 'admin_panel_settings',
      iconType: 'material',
      label: 'Sysadmin.Role.NavLabel',
      link: '/settings/role',
      active: false,
      expandChildren: false,
      studioPermissions: [],
    },
    {
      icon: 'subscription_plan',
      iconType: 'custom',
      label: 'Sysadmin.Subscription.NavLabel',
      link: '/settings/subscription',
      active: false,
      expandChildren: false,
      studioPermissions: [],
    },
    {
      icon: 'support_agent',
      iconType: 'material',
      label: 'Sysadmin.SupportAccess.NavLabel',
      link: '/settings/support',
      active: false,
      expandChildren: false,
      studioPermissions: [],
    },
  ];
}
