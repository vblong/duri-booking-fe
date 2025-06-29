export interface ServiceGroup {
  id: string;
  name: string;
  description: string;
  image: string;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
  serviceCatalogId: string;
}
