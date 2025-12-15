import { BaseModel } from './base.model';

export interface StudioSetting extends BaseModel {
  id: string;
  key: string;
  value: string;
  isPrivate: boolean;
  studioId: string;
  updatedBy: string;
}
