import { BaseModel } from './base.model';

export interface CustomerProfile extends BaseModel {
    customerId: number;
    avgSpent: string;
    cancelCount: number;
    favEmployeeId: string;
    favServiceId: string;
    lastVisitAt: Date;
    noShowCount: number;
    totalSpent: string;
    totalVisits: string;
}

export interface Customer extends BaseModel {
    id: number;
    userId: string;
    storeId: string;
    name: string;
    phone: string;
    email: string;
    gender: string;
    birthday: Date;
    note: string;
    nameVerified: boolean;
    emailVerified: boolean;
    profile?: CustomerProfile;
    tags?: CustomerTagMap[];
}

export enum CustomerTagType {
    SYSTEM = 'system',
    CUSTOM = 'custom',
}

export interface CustomerTag extends BaseModel {
    id: number;
    name: string;
    storeId: string;
    type: CustomerTagType;
}

export interface CustomerTagMap extends BaseModel {
    customerId: number;
    tagId: number;
}
