import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { AppModule } from '../../../../../../../app.module';
import { ClientBookingStore } from '../../../../../../../services/client-booking.store';
import { SelectableTimeslot } from '../time-selection.component';

export interface BookingHour {
  time: string;
  selected: boolean;
  asDate: Date;
  unixTime: number;
  employeeId: string;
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
  _availableTimeSlots: SelectableTimeslot[] = [];
  @Input() set availableTimeSlots(input: SelectableTimeslot[]) {
    this._availableTimeSlots = input;
    // this.generateHours();
  }
  get availableTimeSlots() {
    return this._availableTimeSlots;
  }
  @Input() bookingsOfEmployees: { [key: string]: number } = {};

  @Output() selectedTime: EventEmitter<BookingHour> = new EventEmitter();
  generateHours() {
    console.log('hours generated------------------');
    const selectableTimePerEmployee: { [key: string]: string } = {};
    for (const st of this.availableTimeSlots) {
      if (st.time in selectableTimePerEmployee) {
        if (this.bookingsOfEmployees[st.employeeId]) {
          const otherEmployeeId = selectableTimePerEmployee[st.time];
          if (
            this.bookingsOfEmployees[st.employeeId] <
            this.bookingsOfEmployees[otherEmployeeId]
          )
            selectableTimePerEmployee[st.time] = st.employeeId;
        }
      } else {
        selectableTimePerEmployee[st.time] = st.employeeId;
      }
    }

    this.hours = Object.keys(selectableTimePerEmployee)
      .map((timeStr: string) => {
        const timeslot = timeStr;
        const parts = timeStr.split('T');
        const unixTime = new Date(timeslot).getTime();
        return {
          time: parts[1].slice(0, 5),
          selected: false,
          asDate: new Date(timeslot),
          unixTime: unixTime,
          employeeId: selectableTimePerEmployee[timeStr],
        };
      })
      .sort((a, b) => a.unixTime - b.unixTime);
    this.checkSelectedTime(); // if already selected
  }

  checkSelectedTime() {
    console.log('-------- TIME CHECK ---------');
    this.hours = this.hours.map((hour: BookingHour) => {
      return {
        ...hour,
        selected:
          hour.unixTime === this.clientBookingStore?.dateTime()?.getTime(),
      };
    });
  }

  onTimeSelected(timeOption: BookingHour) {
    console.log('ON TIME SELECTED');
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
    if (isSelected) this.selectedTime.emit(timeOption);
  }
}
