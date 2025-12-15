import { Component, Input } from '@angular/core';
import { AppModule } from '../../../../../app.module';
import { Studio } from '../../../../../models/studio.model';
import { BookingTypeSettingsComponent } from './booking-type-settings/booking-type-settings.component';
import { GeneralBookingSettingsComponent } from './general-booking-settings/general-booking-settings.component';

@Component({
  selector: 'app-booking-settings',
  imports: [
    AppModule,
    BookingTypeSettingsComponent,
    GeneralBookingSettingsComponent,
  ],
  templateUrl: './booking-settings.component.html',
  styleUrl: './booking-settings.component.scss',
})
export class BookingSettingsComponent {
  @Input({ required: true }) studio!: Studio;
}
