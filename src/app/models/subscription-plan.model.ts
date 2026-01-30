import { BaseModel } from './base.model';

export interface SubscriptionPlan extends BaseModel {
  id: number;
  code: string;
  name: string;
  price: number;
  currency: string;
  interval: 'month' | 'year';
  features: string;
  isActive: boolean;
}
