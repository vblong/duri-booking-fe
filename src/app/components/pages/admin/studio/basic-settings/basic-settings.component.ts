import { Component, inject, Input, OnInit } from '@angular/core';
import { AppModule } from '../../../../../app.module';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { Studio } from '../../../../../models/studio.model';
import { StudioService } from '../../../../../services/studio.service';
import { NotificationService } from '../../../../../services/notification.service';

@Component({
  selector: 'app-basic-settings',
  imports: [AppModule],
  templateUrl: './basic-settings.component.html',
  styleUrl: './basic-settings.component.scss',
})
export class BasicSettingsComponent implements OnInit {
  private readonly studioService = inject(StudioService);
  private readonly notification = inject(NotificationService);

  @Input() studio!: Studio;

  form!: FormGroup;

  ngOnInit(): void {
    this.createForm();
    this.loadStudio();
  }

  private createForm() {
    this.form = new FormGroup({
      id: new FormControl('', [Validators.required]),
      name: new FormControl('', [Validators.required]),
      description: new FormControl(''),
      email: new FormControl('', [Validators.required]),
      street: new FormControl('', [Validators.required]),
      streetNumber: new FormControl('', [Validators.required]),
      city: new FormControl('', [Validators.required]),
      phone: new FormControl('', [Validators.required]),
      postalCode: new FormControl('', [Validators.required]),
      openingTime: new FormControl('', [Validators.required]),
      closingTime: new FormControl('', [Validators.required]),
    });
  }

  private async loadStudio(): Promise<void> {
    this.studio = await firstValueFrom(this.studioService.getFirstStudio());
    this.form.patchValue(this.studio);
    
    // Ensure time values are in 24-hour format
    if (this.studio.openingTime) {
      this.form.get('openingTime')?.setValue(this.formatTimeForDisplay(this.studio.openingTime));
    }
    if (this.studio.closingTime) {
      this.form.get('closingTime')?.setValue(this.formatTimeForDisplay(this.studio.closingTime));
    }
  }

  private formatTimeForDisplay(time: string): string {
    if (!time) return '';
    // If time is in HH:MM:SS format, convert to HH:MM
    if (time.includes(':')) {
      const parts = time.split(':');
      return `${parts[0].padStart(2, '0')}:${parts[1].padStart(2, '0')}`;
    }
    return time;
  }

  async onSave(): Promise<void> {
    const formValue = this.form.value;
    
    // Convert time format from HH:MM to HH:MM:SS for backend
    const value: Studio = {
      ...formValue,
      openingTime: this.formatTimeForBackend(formValue.openingTime),
      closingTime: this.formatTimeForBackend(formValue.closingTime)
    };
    
    this.studio = await firstValueFrom(this.studioService.update(value));
    this.form.markAsPristine();
    this.notification.showSaved();
  }

  private formatTimeForBackend(time: string): string {
    if (!time) return '';
    // Convert HH:MM to HH:MM:SS format
    if (time.includes(':') && time.split(':').length === 2) {
      return `${time}:00`;
    }
    return time;
  }
}
