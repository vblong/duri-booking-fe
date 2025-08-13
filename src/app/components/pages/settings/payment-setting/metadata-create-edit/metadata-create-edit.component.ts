import { Component, inject, OnInit } from '@angular/core';
import { AppModule } from '../../../../../app.module';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { PaymentMetadata } from '../../../../../models/payment-metadata.model';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { PaymentMetadataService } from '../../../../../services/payment-metadata.service';
import { DialogRef } from '@angular/cdk/dialog';
import { NotificationService } from '../../../../../services/notification.service';

@Component({
  selector: 'app-metadata-edit',
  imports: [AppModule],
  templateUrl: './metadata-create-edit.component.html',
  styleUrl: './metadata-create-edit.component.scss',
})
export class MetadataCreateEditComponent implements OnInit {
  private readonly dialogData = inject(MAT_DIALOG_DATA);
  private readonly paymentMetadataService = inject(PaymentMetadataService);
  private readonly dialogRef = inject(DialogRef);
  private readonly notification = inject(NotificationService);

  editMode: boolean = false;
  paymentMetadata!: PaymentMetadata;
  form!: FormGroup;

  availableDataTypes: string[] = ['INT', 'FLOAT', 'STRING', 'BOOLEAN'];

  public ngOnInit(): void {
    if (!this.dialogData.paymentTypeId) {
      this.notification.showWarnResponse('Payment type id not provided');
      this.dialogRef.close();
    }

    this.createForm();
    if (this.dialogData.id) this.fillForm();
  }

  private createForm() {
    this.form = new FormGroup({
      id: new FormControl(null),
      name: new FormControl('', [Validators.required, Validators.minLength(1)]),
      dataType: new FormControl('', [Validators.required]),
      sortOrder: new FormControl(0),
      required: new FormControl(false, [Validators.required]),
      paymentTypeId: new FormControl(this.dialogData.paymentTypeId, [
        Validators.required,
      ]),
    });
  }

  private fillForm() {
    this.form.patchValue(this.dialogData);
    this.editMode = true;
  }

  public async onSave() {
    let result;
    if (this.editMode) {
      result = await this.paymentMetadataService.update(this.form.value);
    } else {
      result = await this.paymentMetadataService.create(this.form.value);
    }
    this.notification.showSaved();
    this.dialogRef.close(result);
  }
}
