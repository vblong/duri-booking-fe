import { Component, inject, OnInit } from '@angular/core';
import { AppModule } from '../../../../app.module';
import { PaymentService } from '../../../../services/payment.service';
import { PaymentType } from '../../../../models/payment-type.model';
import { FormControl } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { CreatePaymentTypeDialogComponent } from './create-payment-type-dialog/create-payment-type-dialog.component';
import { MetadataListComponent } from './metadata-list/metadata-list.component';
import { NotificationService } from '../../../../services/notification.service';
import { ConfirmationDialogComponent } from '../../../ui/dialogs/confirmation/confirmation-dialog.component';

@Component({
  selector: 'app-payment-setting',
  imports: [AppModule, MetadataListComponent],
  templateUrl: './payment-setting.component.html',
  styleUrl: './payment-setting.component.scss',
})
export class PaymentSettingComponent implements OnInit {
  private readonly notification = inject(NotificationService);
  private readonly paymentService = inject(PaymentService);
  private readonly matDialog = inject(MatDialog);

  paymentTypes: PaymentType[] = [];
  get selectedPaymentType() {
    return this.paymentTypes.find(
      (pt) => pt?.id === this.selectedPaymentTypeId?.value
    );
  }
  selectedPaymentTypeId: FormControl = new FormControl(-1);

  ngOnInit(): void {
    this.loadPaymentTypes();
  }

  private async loadPaymentTypes(selectedId: number = -1) {
    this.paymentTypes = await this.paymentService.getAll();
    if (selectedId > -1) this.selectedPaymentTypeId.patchValue(selectedId);
    else if (this.paymentTypes.length)
      this.selectedPaymentTypeId.patchValue(this.paymentTypes[0].id);
    else this.selectedPaymentTypeId.patchValue(-1);
  }

  public onCreate() {
    const dialog = this.matDialog.open(CreatePaymentTypeDialogComponent);
    dialog.afterClosed().subscribe((result) => {
      this.loadPaymentTypes(result);
    });
  }

  public onEdit() {
    const dialog = this.matDialog.open(CreatePaymentTypeDialogComponent, {
      data: {
        paymentType: this.selectedPaymentType,
      },
    });
    dialog.afterClosed().subscribe(() => {
      this.loadPaymentTypes(this.selectedPaymentTypeId.value ?? 0);
    });
  }

  public async onDelete() {
    const dialog = this.matDialog.open(ConfirmationDialogComponent, {
      data: {
        title: 'Delete this payment type',
        description: 'All metadata will be deleted. Are you sure?',
      },
    });
    dialog.afterClosed().subscribe(async (ok) => {
      if (ok) {
        await this.paymentService.delete(this.selectedPaymentTypeId.value);
        this.notification.showDeleted();
        this.loadPaymentTypes();
      }
    });
  }
}
