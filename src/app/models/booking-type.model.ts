import { BaseModel } from './base.model';

export interface BookingType extends BaseModel {
  id: string;
  name: string;
  studioId: string;
  flexibleTime: boolean;
  internal: boolean;
  default: boolean;
  multi_days: boolean;
  borderColor: string;
  backgroundColor: string;
  fontColor: string;
}
