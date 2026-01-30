import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SubscriptionPlanEditComponent } from './subscription-plan-edit.component';

describe('SubscriptionPlanEditComponent', () => {
  let component: SubscriptionPlanEditComponent;
  let fixture: ComponentFixture<SubscriptionPlanEditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SubscriptionPlanEditComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SubscriptionPlanEditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
