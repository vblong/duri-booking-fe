export interface ServiceExtra {
  id: string;
  name: string;
  description: string;
  image: string;
  price: number;
  durationInMinutes: number;
  sortOrder: number;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  serviceId: string;
  enabled: boolean;
  internal: boolean;
}
