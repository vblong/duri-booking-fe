import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BookingEditEmployeeComponent } from './booking-edit-employee.component';

describe('BookingEditEmployeeComponent', () => {
  let component: BookingEditEmployeeComponent;
  let fixture: ComponentFixture<BookingEditEmployeeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookingEditEmployeeComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BookingEditEmployeeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
