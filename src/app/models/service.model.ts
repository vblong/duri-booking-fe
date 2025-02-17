export interface Service {
  id: string;
  name: string;
  description: string;
  image: string;
  price: number;
  duration: number;
  type: number;
  parentServiceId: string;
  categoryId: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}
