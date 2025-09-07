import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { AppModule } from '../../../../../../../app.module';
import { ClientBookingStore } from '../../../../../../../services/client-booking.store';

export interface BookingHour {
  time: string;
  selected: boolean;
  asDate: Date;
  unixTime: number;
}

@Component({
  selector: 'app-hour-selection',
  imports: [AppModule],
  templateUrl: './hour-selection.component.html',
  styleUrl: './hour-selection.component.scss',
})
export class HourSelectionComponent {
  clientBookingStore = inject(ClientBookingStore);

  hours: BookingHour[] = [];
  @Input() loading: boolean = false;
  _availableTimeSlots: string[] = [];
  @Input() set availableTimeSlots(input: string[]) {
    this._availableTimeSlots = input;
    this.generateHours();
  }
  get availableTimeSlots() {
    return this._availableTimeSlots;
  }

  @Output() selectedTime: EventEmitter<string> = new EventEmitter();
  generateHours() {
    this.hours = this.availableTimeSlots.map((timeslot: string) => {
      const parts = timeslot.split('T');

      return {
        time: parts[1].slice(0, 5),
        selected: false,
        asDate: new Date(timeslot),
        unixTime: new Date(timeslot).getTime(),
      };
    });
    this.checkSelectedTime();
  }

  checkSelectedTime() {
    this.hours = this.hours.map((hour: BookingHour) => {
      return {
        ...hour,
        selected:
          hour.unixTime === this.clientBookingStore?.dateTime()?.getTime(),
      };
    });
  }

  onTimeSelected(timeOption: BookingHour) {
    let isSelected = true;
    this.hours.forEach((selectableTime: BookingHour) => {
      if (selectableTime.unixTime === timeOption.unixTime) {
        isSelected = !selectableTime.selected;
        selectableTime.selected = isSelected;
        this.clientBookingStore.updateDateTime(
          isSelected ? timeOption.asDate : null
        );
      } else {
        selectableTime.selected = false;
      }
    });
    this.selectedTime.emit(isSelected ? timeOption.time : '');
  }
}
