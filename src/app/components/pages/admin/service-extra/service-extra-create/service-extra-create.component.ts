import { Location } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { AppModule } from '../../../../../app.module';
import { SYMBOL } from '../../../../../enum/symbol.enum';
import { readFileAsDataURL } from '../../../../../helper/file.helper';
import { objectToFormData } from '../../../../../helper/form.helper';
import { NotificationService } from '../../../../../services/notification.service';
import { ServiceExtraService } from '../../../../../services/service-extra.service';

@Component({
  selector: 'app-service-extra-create',
  imports: [AppModule],
  templateUrl: './service-extra-create.component.html',
  styleUrl: './service-extra-create.component.scss',
})
export class ServiceExtraCreateComponent implements OnInit {
  private readonly notification = inject(NotificationService);
  private readonly serviceExtraService = inject(ServiceExtraService);
  private readonly dialogRef = inject(MatDialogRef);
  private readonly dialogData = inject(MAT_DIALOG_DATA);

  SYMBOL = SYMBOL;

  form!: FormGroup;
  serviceId!: string;
  imagePreviewUrl!: string | ArrayBuffer | null;

  public ngOnInit(): void {
    if (this.dialogData?.serviceId) {
      this.serviceId = this.dialogData.serviceId;
      this.createForm();
    } else {
      this.notification.show(
        'Service must be provided',
        '',
        2000,
        'vui-notification-warning'
      );
      this.dialogRef.close();
    }
  }

  private createForm() {
    this.form = new FormGroup({
      name: new FormControl('', Validators.required),
      description: new FormControl('', [Validators.required]),
      price: new FormControl(1, [Validators.required, Validators.min(1)]),
      durationInMinutes: new FormControl(10, [Validators.required]),
      sortOrder: new FormControl(0),
      serviceId: new FormControl(this.serviceId),
      image: new FormControl(null),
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
          'vui-notification-error'
        );
        return Promise.reject(new Error(err as any));
      }
    }
  }

  async onSave() {
    try {
      await this.serviceExtraService.create(this.form.value);
      this.dialogRef.close(true);
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }
}
