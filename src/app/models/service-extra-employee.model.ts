import { BaseModel } from './base.model';

export interface ServiceExtraEmployee extends BaseModel {
  employeeId: string;
  serviceExtraId: string;
  durationInMinutes: number;
  price: number;
}
