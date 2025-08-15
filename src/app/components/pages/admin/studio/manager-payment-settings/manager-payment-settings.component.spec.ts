import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ManagerPaymentSettingsComponent } from './manager-payment-settings.component';

describe('PaymentSettingsComponent', () => {
  let component: ManagerPaymentSettingsComponent;
  let fixture: ComponentFixture<ManagerPaymentSettingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ManagerPaymentSettingsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ManagerPaymentSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
