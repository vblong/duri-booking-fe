import {
  Component,
  effect,
  EventEmitter,
  inject,
  Input,
  Output,
} from '@angular/core';
import { BookingType } from '../../../../../../models/booking-type.model';
import { ClientBookingService } from '../../../../../../services/client-booking.service';
import { NotificationService } from '../../../../../../services/notification.service';
import { UserRelationship } from '../../../../../../services/studio-employee.service';
import { StudioEmployeeStore } from '../../../../../../services/studio-employee.store';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { TranslocoPipe } from '@jsverse/transloco';
import { Studio } from '../../../../../../models/studio.model';
import { StudioStore } from '../../../../../../services/studio.store';

@Component({
  selector: 'app-booking-edit-employee',
  imports: [
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatIconModule,
    MatCheckboxModule,
    TranslocoPipe,
    MatButtonModule,
  ],
  templateUrl: './booking-edit-employee.component.html',
  styleUrl: './booking-edit-employee.component.scss',
})
export class BookingEditEmployeeComponent {
  private readonly studioEmployeeStore = inject(StudioEmployeeStore);
  private readonly clientBookingService = inject(ClientBookingService);
  private readonly notification = inject(NotificationService);
  private readonly studioStore = inject(StudioStore);

  @Input({ required: true }) booking!: any;
  @Input({ required: true }) bookingType!: BookingType;
  @Output() cancelled = new EventEmitter();
  @Output() employeeIdChanged = new EventEmitter();

  studio!: Studio;
  employeeId: string = '';
  employees: UserRelationship[] = [];
  sendEmailNotification: boolean = true;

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

    effect(() => {
      const as = this.studioStore.getActive();
      if (as) this.studio = as;
    });
  }

  public async onSave() {
    if (!this.studio) {
      this.notification.showGeneralError();
      return;
    }

    try {
      if (this.employeeId) {
        await this.clientBookingService.changeTeamMember(
          this.studio.id,
          this.booking.id,
          this.employeeId,
          this.sendEmailNotification,
        );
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
