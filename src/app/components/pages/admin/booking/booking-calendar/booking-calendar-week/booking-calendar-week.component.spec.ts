import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BookingCalendarWeekComponent } from './booking-calendar-week.component';

describe('BookingCalendarWeekComponent', () => {
  let component: BookingCalendarWeekComponent;
  let fixture: ComponentFixture<BookingCalendarWeekComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookingCalendarWeekComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BookingCalendarWeekComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
