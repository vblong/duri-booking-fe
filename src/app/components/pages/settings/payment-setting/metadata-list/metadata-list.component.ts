import { Component, inject, Input, OnInit } from '@angular/core';
import { AppModule } from '../../../../../app.module';
import { PaymentType } from '../../../../../models/payment-type.model';
import { PaymentMetadata } from '../../../../../models/payment-metadata.model';
import { PaymentService } from '../../../../../services/payment.service';
import { TableColumn } from '../../../../../models/tableColumn.model';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmationDialogComponent } from '../../../../ui/dialogs/confirmation/confirmation-dialog.component';
import { PaymentMetadataService } from '../../../../../services/payment-metadata.service';
import { NotificationService } from '../../../../../services/notification.service';
import { MetadataCreateEditComponent } from '../metadata-create-edit/metadata-create-edit.component';

@Component({
  selector: 'app-metadata-list',
  imports: [AppModule],
  templateUrl: './metadata-list.component.html',
  styleUrl: './metadata-list.component.scss',
})
export class MetadataListComponent {
  private readonly paymentService = inject(PaymentService);
  private readonly paymentMetadataService = inject(PaymentMetadataService);
  private readonly matDialog = inject(MatDialog);
  private readonly notification = inject(NotificationService);

  private _paymentType!: PaymentType | undefined;
  @Input({ required: true }) set paymentType(input: PaymentType | undefined) {
    this._paymentType = input;
    this.loadMetadata();
  }
  get paymentType() {
    return this._paymentType;
  }

  paymentMetadata: PaymentMetadata[] = [];

  displayedColumns: TableColumn[] = [
    // { property: 'id', columnLabel: 'Id', span: 1 },
    { property: 'name', columnLabel: 'Property name', span: 2 },
    { property: 'dataType', columnLabel: 'Data type', span: 2 },
    { property: 'required', columnLabel: 'Required', span: 1 },
    { property: 'updatedAt', columnLabel: 'Last updated', span: 3 },
    { property: 'actions', columnLabel: '', span: 3 },
  ];

  private async loadMetadata() {
    if (this.paymentType) {
      this.paymentMetadata =
        await this.paymentMetadataService.getByPaymentTypeId(
          this.paymentType.id
        );
    }
  }

  public onCreate() {
    const dialog = this.matDialog.open(MetadataCreateEditComponent, {
      data: {
        paymentTypeId: this.paymentType?.id,
      },
    });
    dialog.afterClosed().subscribe(() => this.loadMetadata());
  }

  public onEdit(id: number) {
    const selectedMetadata = this.paymentMetadata.find((e) => e.id === id);
    const dialog = this.matDialog.open(MetadataCreateEditComponent, {
      data: {
        ...selectedMetadata,
      },
    });
    dialog.afterClosed().subscribe(() => this.loadMetadata());
  }

  public onDelete(id: number) {
    const dialog = this.matDialog.open(ConfirmationDialogComponent, {
      data: {
        title: 'Delete property',
        description: 'Are you sure you want to delete?',
      },
    });
    dialog.afterClosed().subscribe(async (ok) => {
      if (ok) {
        await this.paymentMetadataService.delete(id);
        this.notification.showDeleted();
        this.loadMetadata();
      }
    });
  }
}
