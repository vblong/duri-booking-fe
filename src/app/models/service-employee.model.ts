import { BaseModel } from './base.model';

export interface ServiceEmployee extends BaseModel {
  employeeId: string;
  serviceId: string;
  durationInMinutes: number;
  price: number;
}
