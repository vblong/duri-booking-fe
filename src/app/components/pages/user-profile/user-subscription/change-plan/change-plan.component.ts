import { Component, inject, OnInit } from '@angular/core';
import { AppModule } from '../../../../../app.module';
import { SubscriptionPlan } from '../../../../../models/subscription-plan.model';
import { SubscriptionPlanService } from '../../../../../services/subscription-plan.service';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { SYMBOL } from '../../../../../enum/symbol.enum';
import { BillingService } from '../../../../../services/billing.service';
import { NotificationService } from '../../../../../services/notification.service';
import { DeviceService } from '../../../../../services/device.service';

@Component({
  selector: 'app-change-plan',
  imports: [AppModule],
  templateUrl: './change-plan.component.html',
  styleUrl: './change-plan.component.scss',
})
export class ChangePlanComponent implements OnInit {
  SYMBOL = SYMBOL;
  private readonly subscriptionPlanService = inject(SubscriptionPlanService);
  private readonly billingService = inject(BillingService);
  protected readonly router = inject(Router);
  protected readonly location = inject(Location);
  private readonly notification = inject(NotificationService);
  private readonly deviceService = inject(DeviceService);

  mobile$ = this.deviceService.isMobile$;

  availablePlans: SubscriptionPlan[] = [];

  public ngOnInit(): void {
    this.loadPlans();
  }

  private async loadPlans() {
    this.availablePlans = await this.subscriptionPlanService.getAll();
    this.availablePlans = this.availablePlans.filter((e) => e.isActive);
  }

  public getFeature(planId: number, key: string) {
    const plan = this.availablePlans.find((e) => e.id === planId);
    const features = JSON.parse(plan?.features ?? '{}');
    return features[key];
  }

  public async onCheckout(planid: number) {
    try {
      const plan = this.availablePlans.find((e) => e.id === planid);
      if (!plan) {
        this.notification.showError('Error extracting plan');
        return;
      }
      const response = await this.billingService.checkout(`${plan.code}`);
      window.location.href = response.url;
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }
}
