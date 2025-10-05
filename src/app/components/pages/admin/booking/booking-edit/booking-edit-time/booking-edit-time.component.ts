import {
  Component,
  EventEmitter,
  inject,
  Input,
  OnInit,
  Output,
} from '@angular/core';
import { AppModule } from '../../../../../../app.module';
import { DeviceService } from '../../../../../../services/device.service';
import { FormBuilder, FormControl } from '@angular/forms';
import { NotificationService } from '../../../../../../services/notification.service';
import { ClientBookingService } from '../../../../../../services/client-booking.service';
import { formatDate } from '../../../../../../helper/datetime.helper';
import { BookingType } from '../../../../../../models/booking-type.model';
import {
  MAT_DATE_LOCALE,
  provideNativeDateAdapter,
} from '@angular/material/core';

@Component({
  selector: 'app-booking-edit-time',
  imports: [AppModule],
  providers: [
    provideNativeDateAdapter(),
    { provide: MAT_DATE_LOCALE, useValue: 'de-DE' },
  ],
  templateUrl: './booking-edit-time.component.html',
  styleUrl: './booking-edit-time.component.scss',
})
export class BookingEditTimeComponent implements OnInit {
  public readonly deviceService = inject(DeviceService);
  private readonly fb = inject(FormBuilder);
  private readonly notification = inject(NotificationService);
  private readonly clientBookingService = inject(ClientBookingService);

  @Input({ required: true }) booking!: any;
  @Input({ required: true }) bookingType!: BookingType;
  @Output() cancelled = new EventEmitter();
  @Output() changed = new EventEmitter();

  form = this.fb.group({
    date: new FormControl(new Date()),
    time: new FormControl(new Date()),
    sendNotification: new FormControl(true),
  });
  public dateControl = this.form.get('date');
  public timeControl = this.form.get('time');
  public notificationControl = this.form.get('sendNotification');
  public get isNormalBooking() {
    return !this.bookingType?.internal;
  }

  public ngOnInit(): void {
    this.mapBookingDateTime();
  }

  private mapBookingDateTime() {
    if (!this.booking) return;
    const dateString = this.booking.bookingTime;
    const date = new Date(dateString.replace(' ', 'T'));
    this.dateControl?.patchValue(date);
    this.timeControl?.patchValue(date);
    this.notificationControl?.patchValue(this.isNormalBooking);
    this.form.markAsPristine();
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
      try {
        await this.clientBookingService.editBookingTimeAdmin(this.booking.id, {
          ...this.booking,
          bookingTime: formatDate(saveDate, 'dd.MM.yyyy HH:mm'),
          bookingDurationInMinutes: this.booking.bookingDurationInMinutes,
          sendNotification: this.form.get('sendNotification')?.value ?? true,
        });
        this.notification.showSaved();
        this.form.markAsPristine();
        this.cancelled.emit();
        this.changed.emit();
      } catch (err) {
        this.notification.showHttpErrorResponse(err);
      }
    }
  }
}
