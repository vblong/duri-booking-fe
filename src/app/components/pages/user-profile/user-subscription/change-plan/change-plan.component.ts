import { AsyncPipe, CommonModule, Location } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { SYMBOL } from '../../../../../enum/symbol.enum';
import { SubscriptionPlan } from '../../../../../models/subscription-plan.model';
import { BillingService } from '../../../../../services/billing.service';
import { DeviceService } from '../../../../../services/device.service';
import { NotificationService } from '../../../../../services/notification.service';
import { SubscriptionPlanService } from '../../../../../services/subscription-plan.service';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { TranslocoPipe } from '@jsverse/transloco';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-change-plan',
  imports: [
    MatIconModule,
    MatButtonModule,
    TranslocoPipe,
    AsyncPipe,
    MatSlideToggleModule,
    FormsModule,
  ],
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

  showYearPlan: boolean = false;
  mobile$ = this.deviceService.isMobile$;

  availablePlans: SubscriptionPlan[] = [];

  get displayedPlans(): SubscriptionPlan[] {
    const sorted = this.availablePlans.filter(
      (e) => e.interval === (this.showYearPlan ? 'year' : 'month'),
    );
    sorted.sort((a, b) => a.price - b.price);
    return sorted;
  }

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
        this.notification.showNotFoundError();
        return;
      }
      const response = await this.billingService.checkout(`${plan.code}`);
      if (plan.code === 'free') {
        this.router.navigate(['/user-profile/subscription/active-plan']);
      } else window.location.href = response.url;
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }
}
