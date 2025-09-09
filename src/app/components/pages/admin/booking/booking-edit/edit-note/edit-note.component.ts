import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { AppModule } from '../../../../../../app.module';
import { formatDate } from '../../../../../../helper/datetime.helper';
import { ClientBookingService } from '../../../../../../services/client-booking.service';
import { NotificationService } from '../../../../../../services/notification.service';

@Component({
  selector: 'app-edit-note',
  imports: [AppModule],
  templateUrl: './edit-note.component.html',
  styleUrl: './edit-note.component.scss',
})
export class EditNoteComponent {
  private readonly bookingService = inject(ClientBookingService);
  private readonly notification = inject(NotificationService);

  private _booking: any;
  @Input({ required: true }) set booking(input: any) {
    this._booking = input;
    this.content = this.booking?.customerNotes ?? '';
  }
  get booking() {
    return this._booking;
  }

  @Output() changed = new EventEmitter<void>();

  editMode = false;
  content = '';
  dirty = false;
  public change() {
    this.dirty = true;
  }

  public async onSave() {
    try {
      await this.bookingService.editBookingNotes(this.booking?.id, {
        ...this.booking,
        customerNotes: this.content,
        sendNotification: false,
        bookingTime: this.getBookingTime(this.booking.bookingTime),
      });
      this.notification.showSaved();
      this.editMode = false;
      this.dirty = false;
      this.changed.emit();
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  private getBookingTime(input: string) {
    const date = new Date(input);
    return formatDate(date, 'dd.MM.yyyy HH:mm');
  }
}
