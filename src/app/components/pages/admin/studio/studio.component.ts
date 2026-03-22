import { Component, inject, OnInit, ViewEncapsulation } from '@angular/core';
import { AppModule } from '../../../../app.module';
import { Studio } from '../../../../models/studio.model';
import { NotificationService } from '../../../../services/notification.service';
import { StudioService } from '../../../../services/studio.service';
import { StudioStore } from '../../../../services/studio.store';
import { BasicSettingsComponent } from './basic-settings/basic-settings.component';
import { BookingSettingsComponent } from './booking-settings/booking-settings.component';
import { ManagerPaymentSettingsComponent } from './manager-payment-settings/manager-payment-settings.component';
import { ThemeSettingsComponent } from './theme-settings/theme-settings.component';
import { OpeningHoursComponent } from './opening-hours/opening-hours.component';

@Component({
  selector: 'app-studio',
  imports: [
    AppModule,
    BasicSettingsComponent,
    ThemeSettingsComponent,
    BookingSettingsComponent,
    ManagerPaymentSettingsComponent,
    OpeningHoursComponent
  ],
  templateUrl: './studio.component.html',
  styleUrl: './studio.component.scss',
  encapsulation: ViewEncapsulation.None,
})
export class StudioComponent implements OnInit {
  studioService = inject(StudioService);
  studioStore = inject(StudioStore);
  notification = inject(NotificationService);

  studio!: Studio;

  ngOnInit(): void {
    this.loadStudio();
  }

  private async loadStudio(): Promise<void> {
    const studio = this.studioStore.getActive();
    if (!studio) {
      this.notification.showError('Error when extracting studio');
      return;
    }
    this.studio = studio;
  }
}
