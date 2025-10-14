import {
  Component,
  effect,
  EventEmitter,
  inject,
  Input,
  Output,
} from '@angular/core';
import { AppModule } from '../../../../../../app.module';
import { BookingType } from '../../../../../../models/booking-type.model';
import { StudioEmployeeStore } from '../../../../../../services/studio-employee.store';
import { User } from '../../../../../../models/user.model';
import { UserRelationship } from '../../../../../../services/studio-employee.service';
import { ClientBookingService } from '../../../../../../services/client-booking.service';
import { NotificationService } from '../../../../../../services/notification.service';
import { formatDate } from '../../../../../../helper/datetime.helper';

@Component({
  selector: 'app-booking-edit-employee',
  imports: [AppModule],
  templateUrl: './booking-edit-employee.component.html',
  styleUrl: './booking-edit-employee.component.scss',
})
export class BookingEditEmployeeComponent {
  private readonly studioEmployeeStore = inject(StudioEmployeeStore);
  private readonly clientBookingService = inject(ClientBookingService);
  private readonly notification = inject(NotificationService);

  @Input({ required: true }) booking!: any;
  @Input({ required: true }) bookingType!: BookingType;
  @Output() cancelled = new EventEmitter();
  @Output() employeeIdChanged = new EventEmitter();

  employeeId: string = '';
  employees: UserRelationship[] = [];

  constructor() {
    effect(() => {
      const employees: UserRelationship[] =
        this.studioEmployeeStore.employees();
      if (employees.length) {
        const bookingEmployeeId =
          this.booking?.employeeId || this.booking?.employee?.id;
        this.employees = employees.filter((e) => e.id !== bookingEmployeeId);
      }
    });
  }

  public async onSave() {
    try {
      if (this.employeeId) {
        await this.clientBookingService.editBookingTimeAdmin(this.booking.id, {
          ...this.booking,
          bookingTime: formatDate(
            new Date(this.booking.bookingTime),
            'dd.MM.yyyy HH:mm'
          ),
          employeeId: this.employeeId,
          sendNotification: false,
        });
        this.notification.showSaved();
        this.cancelled.emit();
        this.employeeIdChanged.emit({
          employeeId: this.employeeId,
          bookingId: this.booking.id,
        });
        this.employeeId = '';
      }
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }
}
