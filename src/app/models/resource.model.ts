import { BaseModel } from './base.model';

export interface Resource extends BaseModel {
  id: number;
  name: string;
  studioId: string;
  quantity: number;
}
