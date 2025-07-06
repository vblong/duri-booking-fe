import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BookingTypeCreateComponent } from './booking-type-create.component';

describe('BookingTypeCreateComponent', () => {
  let component: BookingTypeCreateComponent;
  let fixture: ComponentFixture<BookingTypeCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookingTypeCreateComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BookingTypeCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
