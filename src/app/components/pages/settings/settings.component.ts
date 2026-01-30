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
      label: 'Studio',
      link: '/settings/studio',
      active: false,
    },
    {
      icon: 'payment',
      iconType: 'material',
      label: 'Payment',
      link: '/settings/payment',
      active: false,
    },
    {
      icon: 'people',
      iconType: 'material',
      label: 'User',
      link: '/settings/users',
      active: false,
    },
    {
      icon: 'admin_panel_settings',
      iconType: 'material',
      label: 'Roles',
      link: '/settings/role',
      active: false,
    },
    {
      icon: 'subscription_plan',
      iconType: 'custom',
      label: 'Subscription',
      link: '/settings/subscription',
      active: false,
    },
  ];
}
