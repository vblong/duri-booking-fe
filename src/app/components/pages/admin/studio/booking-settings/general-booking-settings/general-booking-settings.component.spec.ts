import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GeneralBookingSettingsComponent } from './general-booking-settings.component';

describe('GeneralBookingSettingsComponent', () => {
  let component: GeneralBookingSettingsComponent;
  let fixture: ComponentFixture<GeneralBookingSettingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GeneralBookingSettingsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GeneralBookingSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
