import { AfterViewInit, Component, inject } from '@angular/core';
import { AppModule } from '../../../app.module';
import { BasePageComponent } from '../../ui/base-page/base-page.component';
import { SystemStore } from '../../../services/system.store';
import { DeviceService } from '../../../services/device.service';
import { PaymentSettingComponent } from './payment-setting/payment-setting.component';
import { StudioManagementComponent } from './studio-management/studio-management.component';

@Component({
  selector: 'app-settings',
  imports: [
    AppModule,
    BasePageComponent,
    PaymentSettingComponent,
    StudioManagementComponent,
  ],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.scss',
})
export class SettingsComponent implements AfterViewInit {
  systemStore = inject(SystemStore);

  deviceService = inject(DeviceService);
  links = [
    { link: 'studio', label: 'Studio management' },
    { link: 'payment', label: 'Payment setting' },
    { link: 'user', label: 'User setting' },
  ];
  activeLink = this.links[0];

  ngAfterViewInit(): void {
    this.systemStore.setSidebarOpen(false);
  }
}
