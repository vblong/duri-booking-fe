import { DialogRef } from '@angular/cdk/dialog';
import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AppModule } from '../../../../../app.module';
import { NotificationService } from '../../../../../services/notification.service';
import { ServiceService } from '../../../../../services/service.service';
import { Location } from '@angular/common';
import { SYMBOL } from '../../../../../enum/symbol.enum';
import { readFileAsDataURL } from '../../../../../helper/file.helper';
import { objectToFormData } from '../../../../../helper/form.helper';

@Component({
  selector: 'app-service-create',
  imports: [AppModule],
  templateUrl: './service-create.component.html',
  styleUrl: './service-create.component.scss',
})
export class ServiceCreateComponent implements OnInit {
  private readonly serviceService = inject(ServiceService);
  private readonly dialogData = inject(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef);
  private readonly notification = inject(NotificationService);
  public readonly location = inject(Location);

  SYMBOL = SYMBOL;

  form!: FormGroup;
  serviceGroupId: string = '';
  imagePreviewUrl!: string | ArrayBuffer | null;

  ngOnInit(): void {
    if (this.dialogData?.serviceGroupId) {
      this.serviceGroupId = this.dialogData.serviceGroupId;
      this.createForm();
    } else {
      this.notification.show(
        'Service group must be provided',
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
      description: new FormControl(''),
      price: new FormControl(1, [Validators.required, Validators.min(1)]),
      durationInMinutes: new FormControl(10, [Validators.required]),
      sortOrder: new FormControl(0),
      serviceGroupId: new FormControl(this.serviceGroupId),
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
          'vui-notification-error'
        );
        return Promise.reject(new Error(err as any));
      }
    }
  }

  async onSave() {
    try {
      const formData = objectToFormData(this.form.value);
      await this.serviceService.create(formData);
      this.dialogRef.close(true);
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }
}
