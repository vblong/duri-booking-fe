import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { AppModule } from '../../../../../app.module';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { NotificationService } from '../../../../../services/notification.service';
import { ServiceService } from '../../../../../services/service.service';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { SYMBOL } from '../../../../../enum/symbol.enum';
import { Service } from '../../../../../models/service.model';
import { Location } from '@angular/common';

@Component({
  selector: 'app-service-edit',
  imports: [AppModule],
  templateUrl: './service-edit.component.html',
  styleUrl: './service-edit.component.scss',
})
export class ServiceEditComponent implements OnInit {
  private readonly serviceService = inject(ServiceService);
  private readonly dialogData = inject(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef);
  private readonly notification = inject(NotificationService);
  public readonly location = inject(Location);
  private readonly cdr = inject(ChangeDetectorRef);

  SYMBOL = SYMBOL;

  form!: FormGroup;
  serviceGroupId: string = '';
  imagePreviewUrl!: string | ArrayBuffer | null;
  service!: Service;

  ngOnInit(): void {
    if (this.dialogData?.service) {
      this.service = this.dialogData.service;
      this.createForm();
      this.fillForm();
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
      id: new FormControl('', Validators.required),
      name: new FormControl('', Validators.required),
      description: new FormControl(''),
      price: new FormControl(0, [Validators.required, Validators.min(0)]),
      durationInMinutes: new FormControl(10, [Validators.required]),
      sortOrder: new FormControl(0),
      enabled: new FormControl(true, [Validators.required]),
      internal: new FormControl(false, [Validators.required]),
    });
  }

  private fillForm(): void {
    this.form.patchValue(this.service);
    this.form.updateValueAndValidity();
    this.cdr.detectChanges();
  }

  async onSave() {
    try {
      await this.serviceService.update(this.form.value);
      this.dialogRef.close(true);
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }
}
