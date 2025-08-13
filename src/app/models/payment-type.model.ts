import { BaseModel } from './base.model';

export interface PaymentType extends BaseModel {
  id: number;
  name: string;
  sortOrder: number;
  enabled: boolean;
}
