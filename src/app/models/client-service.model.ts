export interface ClientService {
  id: string;
  name: string;
  description: string;
  price: number;
  durationInMinutes: number;
  extraServices?: ClientService[];
  selected: boolean;
}
export interface ClientServiceGroup {
  id: string;
  name: string;
  description: string;
  image: string | null;
  shortDescription: string;
  services: ClientService[];
}
export interface ClientServiceCatalog {
  id: string;
  name: string;
  serviceGroups: ClientServiceGroup[];
}
