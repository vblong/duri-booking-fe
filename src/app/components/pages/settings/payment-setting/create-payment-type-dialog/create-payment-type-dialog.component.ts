import { Component, inject, OnInit } from '@angular/core';
import { AppModule } from '../../../../../app.module';
import { FormControl, Validators } from '@angular/forms';
import { PaymentService } from '../../../../../services/payment.service';
import { MatDialogRef } from '@angular/material/dialog';
import { DIALOG_DATA } from '@angular/cdk/dialog';
import { NotificationService } from '../../../../../services/notification.service';

@Component({
  selector: 'app-create-payment-type-dialog',
  imports: [AppModule],
  templateUrl: './create-payment-type-dialog.component.html',
  styleUrl: './create-payment-type-dialog.component.scss',
})
export class CreatePaymentTypeDialogComponent implements OnInit {
  private readonly paymentService = inject(PaymentService);
  private readonly notification = inject(NotificationService);
  private readonly dialogRef = inject(MatDialogRef);
  private readonly dialogData = inject(DIALOG_DATA);

  editMode: boolean = false;
  paymentTypeId!: number;
  name: FormControl = new FormControl('', [Validators.required]);

  public ngOnInit(): void {
    if (this.dialogData.paymentType) {
      this.paymentTypeId = this.dialogData.paymentType.id;
      this.name.patchValue(this.dialogData.paymentType.name);
      this.editMode = true;
    }
  }

  public async onCreate() {
    let result;
    if (this.editMode) {
      result = await this.paymentService.update(
        this.paymentTypeId,
        this.name.value
      );
    } else {
      result = await this.paymentService.create(this.name.value);
    }
    this.notification.showSaved();
    this.dialogRef.close(result.id);
  }
}
