import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BookingEditTimeComponent } from './booking-edit-time.component';

describe('BookingEditTimeComponent', () => {
  let component: BookingEditTimeComponent;
  let fixture: ComponentFixture<BookingEditTimeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookingEditTimeComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BookingEditTimeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
