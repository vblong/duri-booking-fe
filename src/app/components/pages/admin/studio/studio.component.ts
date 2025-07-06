import { Component, inject, OnInit, ViewEncapsulation } from '@angular/core';
import { Studio } from '../../../../models/studio.model';
import { StudioService } from '../../../../services/studio.service';
import { firstValueFrom } from 'rxjs';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { AppModule } from '../../../../app.module';
import { NotificationService } from '../../../../services/notification.service';
import { BasicSettingsComponent } from './basic-settings/basic-settings.component';
import { ThemeSettingsComponent } from './theme-settings/theme-settings.component';
import { BookingSettingsComponent } from './booking-settings/booking-settings.component';

@Component({
  selector: 'app-studio',
  imports: [
    AppModule,
    BasicSettingsComponent,
    ThemeSettingsComponent,
    BookingSettingsComponent,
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
