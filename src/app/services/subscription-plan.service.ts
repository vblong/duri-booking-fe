import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { SubscriptionPlan } from '../models/subscription-plan.model';

@Injectable({ providedIn: 'root' })
export class SubscriptionPlanService {
  private readonly http = inject(HttpClient);

  getAll() {
    return lastValueFrom(
      this.http.get<SubscriptionPlan[]>('subscription-plan'),
    );
  }

  create(input: Partial<SubscriptionPlan>) {
    return lastValueFrom(
      this.http.post<SubscriptionPlan>('subscription-plan', input),
    );
  }

  update(id: number, input: Partial<SubscriptionPlan>) {
    return lastValueFrom(
      this.http.put<SubscriptionPlan>(`subscription-plan/${id}`, input),
    );
  }

  delete(id: number) {
    return lastValueFrom(this.http.delete(`subscription-plan/${id}`));
  }
}
