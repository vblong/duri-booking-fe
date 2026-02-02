import { SubscriptionPlan } from './subscription-plan.model';

export enum SubscriptionUserStatus {
  TRIALING = 'trialing',
  ACTIVE = 'active',
  PAST_DUE = 'past_due',
  CANCELLED = 'cancelled',
}

export enum SubscriptionUserProvider {
  STRIPE = 'stripe',
  PAYPAL = 'paypal',
  BRAINTREE = 'braintree',
  PADDLE = 'paddle',
  ADYEN = 'adyen',
  MANUAL = 'manual',
}

export interface SubscriptionUser {
  id: number;
  userId: string;
  planId: number;
  status: SubscriptionUserStatus;
  provider: SubscriptionUserProvider;
  providerCustomerId: string;
  providerSubId: string;
  currentPeriodEnd: Date;
  pendingPlanId: number;
  updatedAt: Date;
  createdAt: Date;
  plan?: SubscriptionPlan;
}
