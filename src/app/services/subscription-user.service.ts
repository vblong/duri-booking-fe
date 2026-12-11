import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { SubscriptionUser } from '../models/subscription-user.model';
import { lastValueFrom } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class SubscriptionUserService {
  private readonly http = inject(HttpClient);
  private readonly ENDPOINT_PREFIX = 'subscription-user';
  getAll() {
    return lastValueFrom(
      this.http.get<SubscriptionUser[]>(`${this.ENDPOINT_PREFIX}`),
    );
  }

  getByUserId(id: string) {
    return lastValueFrom(
      this.http.get<SubscriptionUser[]>(`${this.ENDPOINT_PREFIX}/user/${id}`),
    );
  }

  getByPlanId(id: number) {
    return lastValueFrom(
      this.http.get<SubscriptionUser[]>(`${this.ENDPOINT_PREFIX}/plan/${id}`),
    );
  }

  getMyPlans() {
    return lastValueFrom(
      this.http.get<SubscriptionUser[]>(`${this.ENDPOINT_PREFIX}/me`),
    );
  }

  create(input: Partial<SubscriptionUser>) {
    return lastValueFrom(
      this.http.post<SubscriptionUser>(`${this.ENDPOINT_PREFIX}`, input),
    );
  }

  update(id: number, input: SubscriptionUser) {
    return lastValueFrom(
      this.http.put<SubscriptionUser>(`${this.ENDPOINT_PREFIX}/${id}`, input),
    );
  }

  createPaymentLink(
    userId: string,
    priceId: string,
    trialPeriodDays: number,
  ) {
    return lastValueFrom(
      this.http.post(`${this.ENDPOINT_PREFIX}/payment-link`, {
        userId,
        priceId,
        trialPeriodDays,
      }),
    );
  }

  cancel(subId: number) {
    return lastValueFrom(
      this.http.post<any>(`${this.ENDPOINT_PREFIX}/cancel`, { subId }),
    );
  }
}
