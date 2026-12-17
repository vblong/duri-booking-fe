import { BaseModel } from './base.model';

export interface StudioSetting extends BaseModel {
  id: string;
  key: string;
  value: string;
  isPrivate: boolean;
  studioId: string;
  updatedBy: string;
}

export type SlotGenerationStrategyType =
  | 'default'
  | 'exactMinutesTimestamps';

export interface SlotGenerationStrategy {
  type: SlotGenerationStrategyType;
  values?: string;
}
