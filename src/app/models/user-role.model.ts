import { BaseModel } from './base.model';

export interface UserRole extends BaseModel {
  userId: string;
  roleId: string;
}
