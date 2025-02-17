import {
  Component,
  effect,
  EventEmitter,
  inject,
  Input,
  OnInit,
  Output,
} from '@angular/core';
import { AppModule } from '../../../../../../../app.module';
import { ClientBookingStore } from '../../../../../../../services/client-booking.store';

@Component({
  selector: 'app-hour-selection',
  imports: [AppModule],
  templateUrl: './hour-selection.component.html',
  styleUrl: './hour-selection.component.scss',
})
export class HourSelectionComponent {
  clientBookingStore = inject(ClientBookingStore);

  hours: any[] = [];
  START_TIME = 10;
  END_TIME = 17;
  @Input() loading: boolean = false;
  _availableTimeSlots: Date[] = [];
  @Input() set availableTimeSlots(input: Date[]) {
    this._availableTimeSlots = input;
    this.generateHours();
  }
  get availableTimeSlots() {
    return this._availableTimeSlots;
  }

  @Output() selectedTime: EventEmitter<string> = new EventEmitter();

  generateHours() {
    this.hours = this.availableTimeSlots.map((timeslot: Date) => {
      return {
        time: timeslot.toLocaleTimeString('en-GB', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }),
        selected: false,
        asDate: timeslot,
      };
    });
    this.checkSelectedTime();
  }

  checkSelectedTime() {
    this.hours = this.hours.map((hour) => {
      return {
        ...hour,
        selected: hour.time === this.clientBookingStore.time(),
      };
    });
  }

  onTimeSelected(time: string) {
    this.hours.forEach((selectableTime) => {
      selectableTime.selected = selectableTime.time === time;
    });
    this.selectedTime.emit(time);
  }
}
