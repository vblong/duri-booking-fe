import { Component, inject, OnInit, ViewEncapsulation } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AppModule } from '../../../../app.module';
import { Studio } from '../../../../models/studio.model';
import { NotificationService } from '../../../../services/notification.service';
import { StudioService } from '../../../../services/studio.service';
import { BasicSettingsComponent } from './basic-settings/basic-settings.component';
import { BookingSettingsComponent } from './booking-settings/booking-settings.component';
import { ThemeSettingsComponent } from './theme-settings/theme-settings.component';
import { ManagerPaymentSettingsComponent } from './manager-payment-settings/manager-payment-settings.component';

@Component({
  selector: 'app-studio',
  imports: [
    AppModule,
    BasicSettingsComponent,
    ThemeSettingsComponent,
    BookingSettingsComponent,
    ManagerPaymentSettingsComponent,
  ],
  templateUrl: './studio.component.html',
  styleUrl: './studio.component.scss',
  encapsulation: ViewEncapsulation.None,
})
export class StudioComponent implements OnInit {
  studioService = inject(StudioService);
  notification = inject(NotificationService);

  studio!: Studio;

  ngOnInit(): void {
    this.loadStudio();
  }

  private async loadStudio(): Promise<void> {
    this.studio = await firstValueFrom(this.studioService.getFirstStudio());
  }
}
