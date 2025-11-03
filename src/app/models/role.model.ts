import { BaseModel } from './base.model';

export interface Role extends BaseModel {
  id: string;
  name: string;
  slug: string;
  description: string;
  level: number;
  default: boolean;
  isSystem: boolean;
  createdBy: string;
}
