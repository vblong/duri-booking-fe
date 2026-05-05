import { Component } from '@angular/core';
import { ConfirmationDialogComponent } from '../../../../../ui/dialogs/confirmation/confirmation-dialog.component';
import { MatDialogModule } from '@angular/material/dialog';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'app-booking-cancel-confirmation',
  imports: [
    MatDialogModule,
    MatCheckboxModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatButtonModule,
    TranslocoPipe,
  ],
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
