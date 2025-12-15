import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BookingTypeSettingsComponent } from './booking-type-settings.component';

describe('BookingTypeSettingsComponent', () => {
  let component: BookingTypeSettingsComponent;
  let fixture: ComponentFixture<BookingTypeSettingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookingTypeSettingsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BookingTypeSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
