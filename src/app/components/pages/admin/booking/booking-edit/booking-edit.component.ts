import { DialogRef } from '@angular/cdk/dialog';
import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl } from '@angular/forms';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';
import { AppModule } from '../../../../../app.module';
import { dateToBookingString } from '../../../../../helper/datetime.helper';
import { TimeFormatPipePipe } from '../../../../../pipes/time-format-pipe.pipe';
import { BookingService } from '../../../../../services/booking.service';
import { ClientBookingService } from '../../../../../services/client-booking.service';
import { NotificationService } from '../../../../../services/notification.service';

@Component({
  selector: 'app-booking-edit',
  imports: [AppModule, TimeFormatPipePipe],
  providers: [provideNativeDateAdapter()],
  templateUrl: './booking-edit.component.html',
  styleUrl: './booking-edit.component.scss',
})
export class BookingEditComponent implements OnInit {
  dialogData = inject(MAT_DIALOG_DATA);
  bookingService = inject(BookingService);
  clientBookingService = inject(ClientBookingService);
  notification = inject(NotificationService);
  fb = inject(FormBuilder);
  dialogRef = inject(DialogRef);

  booking: any;
  editMode = false;
  form = this.fb.group({
    date: new FormControl(new Date()),
    time: new FormControl(new Date()),
  });
  public dateControl = this.form.get('date');
  public timeControl = this.form.get('time');

  ngOnInit() {
    this.editMode = this.dialogData?.editMode ?? false;
    this.loadBooking();
  }

  public async loadBooking() {
    try {
      if (this.dialogData?.bookingId) {
        const booking: any = await firstValueFrom(
          this.bookingService.getBookingById(this.dialogData?.bookingId)
        );
        if (booking?.length) this.booking = booking[0];
        this.mapBookingDateTime();
      }
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  private mapBookingDateTime() {
    if (!this.booking) return;
    const dateString = this.booking.bookingTime;
    const date = new Date(dateString.replace(' ', 'T'));
    this.dateControl?.patchValue(date);
    this.timeControl?.patchValue(date);
  }

  public async onSave() {
    if (!this.booking) return;
    if (
      this.dateControl?.value instanceof Date &&
      this.timeControl?.value instanceof Date
    ) {
      const day = this.dateControl?.value.getDate();
      const month = this.dateControl?.value.getMonth();
      const year = this.dateControl?.value.getFullYear();
      const hour = this.timeControl?.value.getHours();
      const minutes = this.timeControl?.value.getMinutes();
      const saveDate = new Date(year, month, day, hour, minutes);
      const bookingTimeStr = dateToBookingString(saveDate);
      try {
        await firstValueFrom(
          this.clientBookingService.editBookingTime(
            this.booking.id,
            bookingTimeStr
          )
        );
        this.notification.showSaved();
        this.dialogRef.close(true);
      } catch (err) {
        this.notification.showHttpErrorResponse(err);
        this.dialogRef.close(false);
      }
    }
  }
}
