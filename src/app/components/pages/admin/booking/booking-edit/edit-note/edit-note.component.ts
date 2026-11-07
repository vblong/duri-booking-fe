import { Component, effect, EventEmitter, inject, Input, Output } from '@angular/core';
import { StudioStore } from '../../../../../../services/studio.store';
import { formatDate } from '../../../../../../helper/datetime.helper';
import { ClientBookingService } from '../../../../../../services/client-booking.service';
import { NotificationService } from '../../../../../../services/notification.service';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { TranslocoPipe } from '@jsverse/transloco';
import { Studio } from '../../../../../../models/studio.model';
import { HasPermissionDirective } from '../../../../../../directives/has-permission.directive';
import { StudioPermission } from '../../../../../../guards/studio-role-permission.list';

@Component({
  selector: 'app-edit-note',
  imports: [
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatIconModule,
    TranslocoPipe,
    HasPermissionDirective
  ],
  templateUrl: './edit-note.component.html',
  styleUrl: './edit-note.component.scss',
})
export class EditNoteComponent {
  StudioPermission = StudioPermission;
  private readonly bookingService = inject(ClientBookingService);
  private readonly notification = inject(NotificationService);
  private readonly studioStore = inject(StudioStore);
  private _booking: any;
  @Input({ required: true }) set booking(input: any) {
    this._booking = input;
    this.content = this.booking?.customerNotes ?? '';
  }
  get booking() {
    return this._booking;
  }

  @Output() changed = new EventEmitter<void>();

  studio!: Studio;
  editMode = false;
  content = '';
  dirty = false;

  constructor() {
    effect(() => {
      const as = this.studioStore.getActive();
      if (as) this.studio = as;
    });
  }
  
  public change() {
    this.dirty = true;
  }

  public async onSave() {
    if (!this.studio) {
      this.notification.showGeneralError();
      return;
    }
    try {
      await this.bookingService.editBookingNotes(this.studio.id, this.booking?.id, {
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
