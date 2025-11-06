import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BookingCalendarDayComponent } from './booking-calendar-day.component';

describe('BookingCalendarDayComponent', () => {
  let component: BookingCalendarDayComponent;
  let fixture: ComponentFixture<BookingCalendarDayComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookingCalendarDayComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BookingCalendarDayComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
