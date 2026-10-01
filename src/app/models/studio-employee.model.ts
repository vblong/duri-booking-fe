import { BaseModel } from './base.model';

export enum StudioEmployeeRole {
  owner = 'owner',
  manager = 'manager',
  employee = 'employee',
  observer = 'observer',
}

export interface StudioEmployee extends BaseModel {
  id: string;
  employeeId: string;
  studioId: string;
  role: StudioEmployeeRole;
  alias: string;
  description: string;
  studioRoleId?: string | null;
}

export interface StudioEmployeeImage extends BaseModel {
  id: number;
  image: string;
  storeId: string;
  studioEmployeeId: string;
  createdBy: string;
}
