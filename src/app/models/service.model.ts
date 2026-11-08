export interface Service {
  id: string;
  name: string;
  description: string;
  image: string;
  price: number;
  durationInMinutes: number;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  sortOrder: number;
  serviceGroupId: string;
  enabled: boolean;
  internal: boolean;
  color?: string | null;
}
