import { User } from './user.model';

export interface ClientServiceExtra {
  id: string;
  name: string;
  description: string;
  image: string;
  price: number;
  durationInMinutes: number;
  enabled: boolean;
  internal: boolean;
  serviceId: string;
  sortOrder: number;
  selected: boolean;
}

export interface ClientService {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  durationInMinutes: number;
  serviceExtras?: ClientServiceExtra[];
  enabled: boolean;
  internal: boolean;
  serviceGroupId: string;
  sortOrder: number;
  selected: boolean;
  color?: string | null;
}
export interface ClientServiceGroup {
  id: string;
  name: string;
  description: string;
  image: string | null;
  shortDescription: string;
  services: ClientService[];
  serviceCatalogId: string;
  sortOrder: number;
}
export interface ClientServiceCatalog {
  id: string;
  name: string;
  image: string;
  serviceGroups: ClientServiceGroup[];
  sortOrder: number;
  studioId: string;
}

export interface ClientServiceV2 {
  employee: User;
  serviceCatalogs: ClientServiceCatalog[];
}

export interface ClientBookingEmployee {
  id: string;
  selected: boolean;
  name: string;
  image: string;
}
