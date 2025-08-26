import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BookingCancelConfirmationComponent } from './booking-cancel-confirmation.component';

describe('BookingCancelConfirmationComponent', () => {
  let component: BookingCancelConfirmationComponent;
  let fixture: ComponentFixture<BookingCancelConfirmationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookingCancelConfirmationComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BookingCancelConfirmationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
