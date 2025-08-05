import { AfterViewInit, Component, effect, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AppModule } from '../../../app.module';
import { BookingTypeService } from '../../../services/booking-type.service';
import { StudioStore } from '../../../services/studio.store';
import { SystemStore } from '../../../services/system.store';
import { BasePageComponent } from '../../ui/base-page/base-page.component';
import { DeviceService } from '../../../services/device.service';

@Component({
  selector: 'app-admin',
  imports: [AppModule, BasePageComponent],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.scss',
})
export class AdminComponent implements AfterViewInit {
  systemStore = inject(SystemStore);
  studioStore = inject(StudioStore);
  bookingTypeService = inject(BookingTypeService);
  router = inject(Router);
  deviceService = inject(DeviceService);

  constructor() {
    effect(() => {
      const activeStudio = this.studioStore.getActive();
      if (!activeStudio) this.router.navigateByUrl('/admin/no-studio');
    });
  }

  ngAfterViewInit(): void {
    this.deviceService.isMobile$.subscribe((isMobile) => {
      this.systemStore.setSidebarOpen(!isMobile);
    });
  }
}
