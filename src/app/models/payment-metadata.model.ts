import { BaseModel } from './base.model';

export interface PaymentMetadata extends BaseModel {
  id: number;
  name: string;
  dataType: string;
  sortOrder: number;
  required: boolean;
  paymentTypeId: number;
}
