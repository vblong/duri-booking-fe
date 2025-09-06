import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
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
    let isSelected = true;
    this.hours.forEach((selectableTime) => {
      if (selectableTime.time === time) {
        selectableTime.selected = !selectableTime.selected;
        isSelected = selectableTime.selected;
      } else {
        selectableTime.selected = false;
      }
    });
    this.selectedTime.emit(isSelected ? time : '');
  }
}
