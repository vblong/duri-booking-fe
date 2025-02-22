import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { AppModule } from '../../../app.module';

export interface BookingWeek {
  id: number;
  day: string;
  date: Date;
  selected: boolean;
  numOfBooking: number;
}

@Component({
  selector: 'app-week-calendar',
  imports: [AppModule],
  templateUrl: './week-calendar.component.html',
  styleUrl: './week-calendar.component.scss',
})
export class WeekCalendarComponent implements OnInit {
  currentWeek: BookingWeek[] = [];
  currentDate: Date | null = null;
  offset = 0;

  @Input() pastFilter: boolean = false;
  @Input() weekBadge: string[] = ['', '', '', '', '', '', ''];
  @Output() dateSelected: EventEmitter<{
    id: number;
    day: string;
    date: Date;
    selected: boolean;
  }> = new EventEmitter();
  @Output() weekChanged: EventEmitter<BookingWeek[]> = new EventEmitter();

  ngOnInit(): void {
    this.currentDate = new Date();
    this.currentDate.setHours(0, 0, 0, 0);
    this.currentWeek = this.getCurrentWeek(this.offset);
    this.weekChanged.emit(this.currentWeek);
  }

  getCurrentWeek(offset: number): {
    id: number;
    day: string;
    date: Date;
    selected: boolean;
    numOfBooking: number;
  }[] {
    // const weekDays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const weekDays = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const currentDay = today.getDay(); // Sunday = 0, Monday = 1, ...

    // Find the start of the week (assuming Monday as start)
    const startOfWeek = new Date(today);
    startOfWeek.setDate(
      today.getDate() - (currentDay === 0 ? 6 : currentDay - 1) + offset * 7
    );

    // Generate the week's dates
    const theWeek = Array.from({ length: 7 }, (_, i) => {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      date.setHours(0, 0, 0, 0);
      const selected =
        offset === 0 ? date.getTime() === this.currentDate?.getTime() : i === 0;
      if (selected) this.currentDate = date;
      return {
        id: i,
        day: weekDays[date.getDay()],
        date: date,
        selected: selected,
        numOfBooking: 0,
      };
    });
    return theWeek;
  }

  onDateSelected(date: {
    id: number;
    day: string;
    date: Date;
    selected: boolean;
  }) {
    this.currentWeek.forEach((day) => {
      day.selected = day.id === date.id;
      if (day.selected) this.currentDate = day.date;
    });
    this.dateSelected.emit(date);
  }

  onPreviousWeek() {
    this.offset -= 1;
    this.currentWeek = this.getCurrentWeek(this.offset);
    this.weekChanged.emit(this.currentWeek);
  }

  onNextWeek() {
    this.offset += 1;
    this.currentWeek = this.getCurrentWeek(this.offset);
    this.weekChanged.emit(this.currentWeek);
  }
}
