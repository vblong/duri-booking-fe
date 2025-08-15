import { BaseModel } from './base.model';

export interface PaymentStudio extends BaseModel {
  paymentTypeId: number;
  studioId: number;
  metaData: string;
  enable: boolean;
}
