import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  inject,
  Input,
  OnInit,
  Output,
} from '@angular/core';
import { AppModule } from '../../../app.module';
import { ClientBookingStore } from '../../../services/client-booking.store';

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
  private readonly cdr = inject(ChangeDetectorRef);

  currentWeek: BookingWeek[] = [];
  currentDate: Date | null = null;
  offset = 0;

  @Input() initialDate!: Date;
  @Input() pastDayMark: boolean = false;
  @Input() weekDayMark: number[] = []; //
  @Input() weekBadge: string[] = ['', '', '', '', '', '', ''];
  @Output() dateSelected: EventEmitter<{
    id: number;
    day: string;
    date: Date;
    selected: boolean;
  }> = new EventEmitter();
  @Output() weekChanged: EventEmitter<BookingWeek[]> = new EventEmitter();

  isPast(date: Date) {
    if (!this.currentDate) {
      return false;
    }
    const now = new Date(); // Current date & time
    now.setHours(0, 0, 0, 0); // Normalize to midnight for date-only comparison

    const inputDate = new Date(date);
    inputDate.setHours(0, 0, 0, 0); // Normalize to midnight

    const isPast = inputDate < now;

    return isPast;
  }

  isMarkDate(date: Date) {
    if (!this.currentDate) {
      return false;
    }
    const inputDate = new Date(date);
    inputDate.setHours(0, 0, 0, 0); // Normalize to midnight

    const dayOfWeek = inputDate.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
    return this.weekDayMark.includes(dayOfWeek);
  }

  ngOnInit(): void {
    this.currentDate = new Date();
    this.currentDate.setHours(0, 0, 0, 0);
    this.currentWeek = this.getCurrentWeek(this.offset);
    if (this.initialDate) this.initInitialWeek();
    this.weekChanged.emit(this.currentWeek);
  }

  getCurrentWeek(offset: number): {
    id: number;
    day: string;
    date: Date;
    selected: boolean;
    numOfBooking: number;
  }[] {
    const weekDays = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fri', 'Sa'];
    // const weekDays = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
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

  private initInitialWeek() {
    if (!this.initialDate) return;
    const initialDateTime = this.initialDate.getTime();
    while (
      initialDateTime > this.currentWeek[6].date.getTime() ||
      initialDateTime < this.currentWeek[0].date.getTime()
    ) {
      if (initialDateTime > this.currentWeek[6].date.getTime()) {
        this.offset += 1;
      }
      if (initialDateTime < this.currentWeek[0].date.getTime()) {
        this.offset -= 1;
      }
      this.currentWeek = this.getCurrentWeek(this.offset);
      this.cdr.detectChanges();
    }
    const selectedDate = new Date(this.initialDate);
    selectedDate.setHours(0, 0, 0, 0);
    this.currentWeek.forEach((date: BookingWeek) => {
      const weekDate = new Date(date.date);
      weekDate.setHours(0, 0, 0, 0);
      if (selectedDate.getTime() === weekDate.getTime()) {
        this.onDateSelected(date);
      }
    });
    console.log('i got this...............');
    this.weekChanged.emit(this.currentWeek);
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
    this.currentDate = date.date;
    this.dateSelected.emit(date);
  }

  onPreviousWeek() {
    this.offset -= 1;
    this.currentWeek = this.getCurrentWeek(this.offset);
    this.onDateSelected(this.currentWeek[6]);
    this.weekChanged.emit(this.currentWeek);
  }

  onNextWeek() {
    this.offset += 1;
    this.currentWeek = this.getCurrentWeek(this.offset);
    this.onDateSelected(this.currentWeek[0]);
    this.weekChanged.emit(this.currentWeek);
  }
}
