export interface Service {
  id: string;
  name: string;
  price: number;
  durationInMinutes: number;
  extraServices?: Service[];
  selected: boolean;
}
export interface ServiceGroup {
  id: string;
  name: string;
  description: string;
  image: string | null;
  shortDescription: string;
  services: Service[];
}
export interface ServiceCatalog {
  id: string;
  name: string;
  serviceGroups: ServiceGroup[];
}
