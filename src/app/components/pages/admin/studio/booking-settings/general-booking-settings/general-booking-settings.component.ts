import { Component, inject, Input, OnInit } from '@angular/core';
import { AppModule } from '../../../../../../app.module';
import { Studio } from '../../../../../../models/studio.model';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { StudioSettingsStore } from '../../../../../../services/studio-settings.store';
import { StudioSetting } from '../../../../../../models/studio-settings.model';
import { StudioSettingsService } from '../../../../../../services/studio-settings.service';
import { NotificationService } from '../../../../../../services/notification.service';

@Component({
  selector: 'app-general-booking-settings',
  imports: [AppModule],
  templateUrl: './general-booking-settings.component.html',
  styleUrl: './general-booking-settings.component.scss',
})
export class GeneralBookingSettingsComponent implements OnInit {
  private readonly studioSettingsStore = inject(StudioSettingsStore);
  private readonly studioSettingsService = inject(StudioSettingsService);
  private readonly notification = inject(NotificationService);

  @Input({ required: true }) studio!: Studio;

  settings: StudioSetting[] = [];
  form!: FormGroup;

  get maxBookableDate(): Date {
    const date = new Date();
    date.setDate(
      date.getDate() +
        Number.parseInt(this.form?.get('maxBookableDate')?.value ?? 90),
    );
    return date;
  }

  public ngOnInit(): void {
    this.createForm();
    this.loadSettings();
  }

  private async loadSettings() {
    this.settings = this.studioSettingsStore.settings();
    if (!this.settings.length) {
      this.settings = await this.studioSettingsService.getAll(this.studio.id);
    }
    this.fillForm();
  }

  private createForm() {
    // Declare hard-coded settings here
    this.form = new FormGroup({
      allowAnyoneBooking: new FormControl(false, [Validators.required]),
      maxBookableDate: new FormControl(90, [
        Validators.required,
        Validators.min(1),
        Validators.max(180),
      ]),
    });
  }

  private fillForm() {
    for (const setting of this.settings) {
      const key = setting.key;
      const control = this.form.get(key);

      // Ignore settings that are not supported
      if (!control) continue;

      control.patchValue(setting.value);
    }
  }

  protected async onSave() {
    try {
      const settings: { key: string; value: any; isPrivate: boolean }[] = [];

      for (const key of Object.keys(this.form.controls)) {
        settings.push({
          key,
          value: this.form.get(key)?.value,
          isPrivate: false,
        });
      }
      await this.studioSettingsService.create(settings, this.studio.id);
      this.notification.showSaved();
      this.form.markAsPristine();
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }
}
