import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SubscriptionPlanFeatureComponent } from './subscription-plan-feature.component';

describe('SubscriptionPlanFeatureComponent', () => {
  let component: SubscriptionPlanFeatureComponent;
  let fixture: ComponentFixture<SubscriptionPlanFeatureComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SubscriptionPlanFeatureComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SubscriptionPlanFeatureComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
