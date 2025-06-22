import { Component, inject, OnInit } from '@angular/core';
import { Studio } from '../../../../models/studio.model';
import { StudioService } from '../../../../services/studio.service';
import { firstValueFrom } from 'rxjs';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { AppModule } from '../../../../app.module';
import { NotificationService } from '../../../../services/notification.service';

@Component({
  selector: 'app-studio',
  imports: [AppModule],
  templateUrl: './studio.component.html',
  styleUrl: './studio.component.scss',
})
export class StudioComponent implements OnInit {
  studioService = inject(StudioService);
  notification = inject(NotificationService);

  studio!: Studio;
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
