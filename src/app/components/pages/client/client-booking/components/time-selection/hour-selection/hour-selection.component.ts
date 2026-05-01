import {
  Component,
  effect,
  EventEmitter,
  inject,
  Input,
  Output,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { WEEKDATES_LOWERCASE } from '../../../../../../../constants';
import { Studio } from '../../../../../../../models/studio.model';
import { ClientBookingStore } from '../../../../../../../services/client-booking.store';
import { StudioStore } from '../../../../../../../services/studio.store';
import { JoinWaitListComponent } from '../join-wait-list/join-wait-list.component';
import { SelectableTimeslot } from '../time-selection.component';
import { TranslocoPipe } from '@jsverse/transloco';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';

export interface BookingHour {
  time: string;
  selected: boolean;
  asDate: Date;
  unixTime: number;
  employeeId: string;
}

@Component({
  selector: 'app-hour-selection',
  imports: [TranslocoPipe, MatIconModule, MatCheckboxModule, MatButtonModule],
  templateUrl: './hour-selection.component.html',
  styleUrl: './hour-selection.component.scss',
})
export class HourSelectionComponent {
  private readonly clientBookingStore = inject(ClientBookingStore);
  private readonly matDialog = inject(MatDialog);
  private readonly studioStore = inject(StudioStore);

  hours: BookingHour[] = [];
  _availableTimeSlots: SelectableTimeslot[] = [];
  @Input() hint: string | null = null;
  @Input() set availableTimeSlots(input: SelectableTimeslot[]) {
    this._availableTimeSlots = input;
    this.generateHours();
  }
  get availableTimeSlots() {
    return this._availableTimeSlots;
  }
  @Input() bookingsOfEmployees: { [key: string]: number } = {};

  @Output() selectedTime: EventEmitter<BookingHour> = new EventEmitter();

  selectedDate!: Date;
  studio!: Studio;

  get isPast() {
    const selectedDate = new Date(this.selectedDate);
    const now = new Date();

    selectedDate.setHours(0, 0, 0, 0);
    now.setHours(0, 0, 0, 0);
    return selectedDate < now;
  }

  get isWorkingDay() {
    const weekdate = WEEKDATES_LOWERCASE[this.selectedDate.getDay()];
    const openingTime = this.studio[`${weekdate}OpeningTime` as keyof Studio];
    const closingTime = this.studio[`${weekdate}ClosingTime` as keyof Studio];
    return openingTime !== '00:00:00' || closingTime !== '00:00:00';
  }

  constructor() {
    effect(() => {
      const date = this.clientBookingStore.date();
      this.selectedDate = date;
    });

    effect(() => {
      const as = this.studioStore.getActive();
      if (as) this.studio = as;
    });
  }

  generateHours() {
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
          isSelected ? timeOption.asDate : null,
        );
      } else {
        selectableTime.selected = false;
      }
    });
    if (isSelected) this.selectedTime.emit(timeOption);
  }

  onOpenWaitListDialog() {
    this.matDialog.open(JoinWaitListComponent, {
      width: '80vw',
    });
  }
}
