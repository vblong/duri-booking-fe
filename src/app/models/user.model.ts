import { StudioEmployee } from './studio-employee.model';

export interface User {
  id: string;
  name: string;
  address: string;
  email: string;
  phoneNumber: string;
  image: string;
  description: string;
  role: string; // TODO deprecated
  roles?: any[];
  createdAt: Date;
  updatedAt: Date;
  relationShip?: StudioEmployee;
  relationship?: StudioEmployee;
  language: string;
  emailVerified: boolean;
}
