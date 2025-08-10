import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { AppModule } from '../../../../../app.module';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { SYMBOL } from '../../../../../enum/symbol.enum';
import { NotificationService } from '../../../../../services/notification.service';
import { ServiceExtraService } from '../../../../../services/service-extra.service';
import { ServiceExtra } from '../../../../../models/service-extra.model';

@Component({
  selector: 'app-service-extra-edit',
  imports: [AppModule],
  templateUrl: './service-extra-edit.component.html',
  styleUrl: './service-extra-edit.component.scss',
})
export class ServiceExtraEditComponent implements OnInit {
  private readonly notification = inject(NotificationService);
  private readonly serviceExtraService = inject(ServiceExtraService);
  private readonly dialogRef = inject(MatDialogRef);
  private readonly dialogData = inject(MAT_DIALOG_DATA);
  private readonly cdr = inject(ChangeDetectorRef);

  SYMBOL = SYMBOL;

  form!: FormGroup;
  serviceId!: string;
  serviceExtra!: ServiceExtra;

  public ngOnInit(): void {
    if (this.dialogData?.serviceExtra) {
      this.serviceExtra = this.dialogData?.serviceExtra;
      this.createForm();
      this.fillForm();
    } else {
      this.notification.show(
        'Service extra must be provided',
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
      serviceId: new FormControl(this.serviceId),
      image: new FormControl(null),
      enabled: new FormControl(true, [Validators.required]),
      internal: new FormControl(false, [Validators.required]),
    });
  }

  private fillForm() {
    this.form.patchValue(this.serviceExtra);
    this.form.updateValueAndValidity();
    this.cdr.detectChanges();
  }

  public async onSave() {
    try {
      await this.serviceExtraService.update(this.form.value);
      this.dialogRef.close(true);
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }
}
