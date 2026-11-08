import { Component, Input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { StudioPermission } from '../../../../../guards/studio-role-permission.list';
import { Studio } from '../../../../../models/studio.model';
import { BookingTypeSettingsComponent } from './booking-type-settings/booking-type-settings.component';
import { GeneralBookingSettingsComponent } from './general-booking-settings/general-booking-settings.component';

@Component({
  selector: 'app-booking-settings',
  imports: [
    MatCardModule,
    BookingTypeSettingsComponent,
    GeneralBookingSettingsComponent,
  ],
  templateUrl: './booking-settings.component.html',
  styleUrl: './booking-settings.component.scss',
})
export class BookingSettingsComponent {
  StudioPermission = StudioPermission;
  @Input({ required: true }) studio!: Studio;
}
