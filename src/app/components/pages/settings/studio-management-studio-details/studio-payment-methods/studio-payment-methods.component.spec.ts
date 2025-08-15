import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StudioPaymentMethodsComponent } from './studio-payment-methods.component';

describe('StudioPaymentMethodsComponent', () => {
  let component: StudioPaymentMethodsComponent;
  let fixture: ComponentFixture<StudioPaymentMethodsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StudioPaymentMethodsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StudioPaymentMethodsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
