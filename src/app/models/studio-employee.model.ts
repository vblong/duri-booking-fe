import { BaseModel } from './base.model';

export interface StudioEmployee extends BaseModel {
  id: string;
  employeeId: string;
  studioId: string;
}
