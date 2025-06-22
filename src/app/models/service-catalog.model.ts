export interface ServiceCatalog {
  id: string;
  name: string;
  image: string;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  studioId: string;
}
