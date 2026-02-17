import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppModule } from '../../../../../app.module';
import { SYMBOL } from '../../../../../enum/symbol.enum';
import { SubscriptionPlan } from '../../../../../models/subscription-plan.model';
import {
  SubscriptionUser,
  SubscriptionUserStatus,
} from '../../../../../models/subscription-user.model';
import { SubscriptionUserService } from '../../../../../services/subscription-user.service';
import { ChangePlanComponent } from '../change-plan/change-plan.component';

@Component({
  selector: 'app-active-plan',
  imports: [AppModule, ChangePlanComponent],
  templateUrl: './active-plan.component.html',
  styleUrl: './active-plan.component.scss',
})
export class ActivePlanComponent implements OnInit {
  SYMBOL = SYMBOL;
  private readonly subscriptionUserService = inject(SubscriptionUserService);
  protected readonly router = inject(Router);

  allPlans: SubscriptionUser[] = [];
  plan!: SubscriptionUser | null;

  get currentPlan(): SubscriptionPlan | null {
    if (!this.plan?.plan) return null;
    return this.plan.plan;
  }

  get noPlan(): boolean {
    return this.allPlans.length === 0;
  }

  public ngOnInit(): void {
    this.loadMyPlans();
  }

  private async loadMyPlans() {
    this.allPlans = await this.subscriptionUserService.getMyPlans();
    if (this.allPlans.length) this.plan = this.allPlans[0];
    this.plan =
      this.allPlans.find((e) => e.status === SubscriptionUserStatus.ACTIVE) ??
      null;
  }
}
