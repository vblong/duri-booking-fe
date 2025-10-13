import { BaseModel } from './base.model';

export type DayOfWeek =
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday';

export const dayOrder: Record<DayOfWeek, number> = {
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
  sunday: 7,
};

export interface StudioEmployeeWorkingTime extends BaseModel {
  id: string;
  studioEmployeeId: string;
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
}
