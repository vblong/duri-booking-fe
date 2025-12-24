import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConfirmBookingChangedComponent } from './confirm-booking-changed.component';

describe('ConfirmBookingChangedComponent', () => {
  let component: ConfirmBookingChangedComponent;
  let fixture: ComponentFixture<ConfirmBookingChangedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConfirmBookingChangedComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConfirmBookingChangedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
