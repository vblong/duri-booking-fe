import { Location } from '@angular/common';
import { Component, effect, inject, OnInit } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { SYMBOL } from '../../../../../enum/symbol.enum';
import { readFileAsDataURL } from '../../../../../helper/file.helper';
import { objectToFormData } from '../../../../../helper/form.helper';
import { NotificationService } from '../../../../../services/notification.service';
import { ServiceService } from '../../../../../services/service.service';
import { MatFormFieldModule } from '@angular/material/form-field';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { MatButtonModule } from '@angular/material/button';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatInputModule } from '@angular/material/input';
import { Studio } from '../../../../../models/studio.model';
import { StudioStore } from '../../../../../services/studio.store';
import { ColorFieldComponent } from '../../../../ui/color-field/color-field.component';

@Component({
  selector: 'app-service-create',
  imports: [
    MatDialogModule,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    TranslocoModule,
    MatButtonModule,
    MatSlideToggleModule,
    MatInputModule,
    MatCheckboxModule,
    ColorFieldComponent,
  ],
  templateUrl: './service-create.component.html',
  styleUrl: './service-create.component.scss',
})
export class ServiceCreateComponent implements OnInit {
  private readonly serviceService = inject(ServiceService);
  private readonly dialogData = inject(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef);
  private readonly notification = inject(NotificationService);
  public readonly location = inject(Location);
  private readonly studioStore = inject(StudioStore);

  SYMBOL = SYMBOL;

  studio!: Studio;
  form!: FormGroup;
  serviceGroupId: string = '';
  imagePreviewUrl!: string | ArrayBuffer | null;

  constructor() {
    effect(() => {
      const as = this.studioStore.getActive();
      if (as) this.studio = as;
    });
  }
  ngOnInit(): void {
    if (this.dialogData?.serviceGroupId) {
      this.serviceGroupId = this.dialogData.serviceGroupId;
      this.createForm();
    } else {
      this.notification.show(
        'Service group must be provided',
        '',
        2000,
        'vui-notification-warning',
      );
      this.dialogRef.close();
    }
  }

  private createForm() {
    this.form = new FormGroup({
      name: new FormControl('', Validators.required),
      description: new FormControl(''),
      price: new FormControl(0, [Validators.required, Validators.min(0)]),
      durationInMinutes: new FormControl(10, [Validators.required]),
      sortOrder: new FormControl(0),
      serviceGroupId: new FormControl(this.serviceGroupId),
      image: new FormControl(null),
      enabled: new FormControl(true, [Validators.required]),
      internal: new FormControl(false, [Validators.required]),
      color: new FormControl<string | null>(null),
    });
  }

  async onFileSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      try {
        this.imagePreviewUrl = await readFileAsDataURL(file);
        this.form.get('image')?.patchValue(file);
      } catch (err) {
        this.notification.show(
          "Can't load image",
          '',
          10000,
          'vui-notification-error',
        );
        return Promise.reject(new Error(err as any));
      }
    }
  }

  async onSave() {
    try {
      console.log('?? LD ??');
      const formData = objectToFormData(this.form.value);
      await this.serviceService.create(this.studio.id, formData);
      this.dialogRef.close(true);
    } catch (err) {
      console.log('goes here', err);
      this.notification.showHttpErrorResponse(err);
    }
  }
}
