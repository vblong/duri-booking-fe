import { BaseModel } from "./base.model";

export interface ServiceResource extends BaseModel {
    id: number;
    serviceId: string;
    resourceId: number;
    quantity: number;
}