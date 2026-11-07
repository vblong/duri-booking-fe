import {
  Component,
  effect,
  EventEmitter,
  inject,
  Input,
  OnInit,
  Output,
} from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import {
  MAT_DATE_LOCALE,
  provideNativeDateAdapter,
} from '@angular/material/core';
import { formatDate } from '../../../../../../helper/datetime.helper';
import { BookingType } from '../../../../../../models/booking-type.model';
import { ClientBookingService } from '../../../../../../services/client-booking.service';
import { DeviceService } from '../../../../../../services/device.service';
import { NotificationService } from '../../../../../../services/notification.service';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatTimepickerModule } from '@angular/material/timepicker';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { TranslocoPipe } from '@jsverse/transloco';
import { StudioStore } from '../../../../../../services/studio.store';
import { Studio } from '../../../../../../models/studio.model';

@Component({
  selector: 'app-booking-edit-time',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatTimepickerModule,
    MatIconModule,
    MatButtonModule,
    MatCheckboxModule,
    TranslocoPipe,
  ],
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
  private readonly studioStore = inject(StudioStore);

  @Input({ required: true }) booking!: any;
  @Input({ required: true }) bookingType!: BookingType;
  @Output() cancelled = new EventEmitter();
  @Output() changed = new EventEmitter();

  studio!: Studio;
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

  constructor() {
    effect(() => {
      const as = this.studioStore.getActive();
      if (as) this.studio = as;
    });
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
    if (!this.studio) {
      this.notification.showGeneralError();
      return;
    }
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
        await this.clientBookingService.editBookingTimeAdmin(
          this.studio.id,
          this.booking.id,
          {
            ...this.booking,
            bookingTime: formatDate(saveDate, 'dd.MM.yyyy HH:mm'),
            bookingDurationInMinutes: this.booking.bookingDurationInMinutes,
            sendNotification: this.form.get('sendNotification')?.value ?? true,
          },
        );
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
