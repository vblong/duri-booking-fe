import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AppModule } from '../../../../../../app.module';
import { SYMBOL } from '../../../../../../enum/symbol.enum';
import { TimeFormatPipePipe } from '../../../../../../pipes/time-format-pipe.pipe';

@Component({
  selector: 'app-confirm-booking-changed',
  imports: [AppModule, TimeFormatPipePipe],
  templateUrl: './confirm-booking-changed.component.html',
  styleUrl: './confirm-booking-changed.component.scss',
})
export class ConfirmBookingChangedComponent {
  SYMBOL = SYMBOL;
  private readonly dialogData = inject(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef);

  get currentPrice() {
    return this.dialogData?.booking?.bookingTotalPrice ?? 0;
  }

  get updatedPrice() {
    return this.dialogData?.updatedPrice ?? 0;
  }

  get currentDuration() {
    return this.dialogData?.booking?.bookingDurationInMinutes ?? 0;
  }

  get updatedDuration() {
    return this.dialogData?.updatedDuration ?? 0;
  }

  get currentEmployeeName() {
    const alias =
      this?.dialogData?.booking?.employee?.relationship?.alias ?? '';
    return alias.length ? alias : this.dialogData?.booking?.employee?.name;
  }

  get updatedEmployeeName() {
    return this.dialogData?.updatedEmployee ?? '';
  }

  public onConfirm() {
    this.dialogRef.close(true);
  }
}
