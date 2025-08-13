import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreatePaymentTypeDialogComponent } from './create-payment-type-dialog.component';

describe('CreatePaymentTypeDialogComponent', () => {
  let component: CreatePaymentTypeDialogComponent;
  let fixture: ComponentFixture<CreatePaymentTypeDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreatePaymentTypeDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CreatePaymentTypeDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
