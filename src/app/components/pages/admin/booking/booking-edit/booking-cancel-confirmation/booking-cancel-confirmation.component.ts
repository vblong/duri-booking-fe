import { Component } from '@angular/core';
import { AppModule } from '../../../../../../app.module';
import { ConfirmationDialogComponent } from '../../../../../ui/dialogs/confirmation/confirmation-dialog.component';

@Component({
  selector: 'app-booking-cancel-confirmation',
  imports: [AppModule],
  templateUrl: './booking-cancel-confirmation.component.html',
  styleUrl: './booking-cancel-confirmation.component.scss',
})
export class BookingCancelConfirmationComponent extends ConfirmationDialogComponent {
  sendEmailNotification: boolean = false;

  override onClose(result: boolean): void {
    this.dialogRef.close({
      result: result,
      sendEmailNotification: this.sendEmailNotification,
    });
  }
}
