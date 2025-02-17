import { Service } from './service.model';

export interface Category {
  id: string;
  name: string;
  description: string;
  image: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  studioId: string;
  services: Service[];
}
