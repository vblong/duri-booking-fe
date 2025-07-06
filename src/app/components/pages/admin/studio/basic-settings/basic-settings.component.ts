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
      phone: new FormControl('', [Validators.required]),
      postalCode: new FormControl('', [Validators.required]),
    });
  }

  private async loadStudio(): Promise<void> {
    this.studio = await firstValueFrom(this.studioService.getFirstStudio());
    this.form.patchValue(this.studio);
  }

  async onSave(): Promise<void> {
    const value: Studio = this.form.value;
    this.studio = await firstValueFrom(this.studioService.update(value));
    this.form.markAsTouched();
    this.notification.showSaved();
  }
}
