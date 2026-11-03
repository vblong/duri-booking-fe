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
import { MatFormFieldModule } from '@angular/material/form-field';
import { SYMBOL } from '../../../../../enum/symbol.enum';
import { readFileAsDataURL } from '../../../../../helper/file.helper';
import { NotificationService } from '../../../../../services/notification.service';
import { ServiceExtraService } from '../../../../../services/service-extra.service';
import { MatInputModule } from '@angular/material/input';
import { TranslocoModule } from '@jsverse/transloco';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { Studio } from '../../../../../models/studio.model';
import { StudioStore } from '../../../../../services/studio.store';

@Component({
  selector: 'app-service-extra-create',
  imports: [
    MatDialogModule,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    CommonModule,
    MatSlideToggleModule,
    MatCheckboxModule,
    TranslocoModule,
  ],
  templateUrl: './service-extra-create.component.html',
  styleUrl: './service-extra-create.component.scss',
})
export class ServiceExtraCreateComponent implements OnInit {
  private readonly notification = inject(NotificationService);
  private readonly serviceExtraService = inject(ServiceExtraService);
  private readonly dialogRef = inject(MatDialogRef);
  private readonly dialogData = inject(MAT_DIALOG_DATA);
  private readonly studioStore = inject(StudioStore);

  SYMBOL = SYMBOL;

  studio!: Studio;
  form!: FormGroup;
  serviceId!: string;
  imagePreviewUrl!: string | ArrayBuffer | null;

  constructor() {
    effect(() => {
      const as = this.studioStore.getActive();
      if (as) this.studio = as;
    });
  }

  public ngOnInit(): void {
    if (this.dialogData?.serviceId) {
      this.serviceId = this.dialogData.serviceId;
      this.createForm();
    } else {
      this.notification.show(
        'Service must be provided',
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
      serviceId: new FormControl(this.serviceId),
      image: new FormControl(null),
      enabled: new FormControl(true, [Validators.required]),
      internal: new FormControl(false, [Validators.required]),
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
        throw new Error(err as any);
      }
    }
  }

  async onSave() {
    try {
      await this.serviceExtraService.create(this.studio.id, this.form.value);
      this.dialogRef.close(true);
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }
}
