import { StudioEmployee } from './studio-employee.model';

export interface Studio {
  id: string;
  name: string;
  description: string;
  street: string;
  streetNumber: string;
  city: string;
  postalCode: string;
  email: string;
  phone: string;
  mondayOpeningTime: string;
  mondayClosingTime: string;
  tuesdayOpeningTime: string;
  tuesdayClosingTime: string;
  wednesdayOpeningTime: string;
  wednesdayClosingTime: string;
  thursdayOpeningTime: string;
  thursdayClosingTime: string;
  fridayOpeningTime: string;
  fridayClosingTime: string;
  saturdayOpeningTime: string;
  saturdayClosingTime: string;
  sundayOpeningTime: string;
  sundayClosingTime: string;
  image: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  timezone: string;
  handle: string;
  relationship?: StudioEmployee;
}
