import { BaseModel } from "./base.model";
import { ClientService } from "./client-service.model";

export interface WaitList extends BaseModel {
    id: number,
    studioId: string;
    customerName: string;
    customerPhone: string,
    preferredDate: string,
    preferredTimeFrom: string,
    preferredTimeTo: string,
    status: string,
    notes: string,
    services?: { waitListId: number, services: ClientService[] };
}

export interface WaitListJoinRequest extends WaitList {
    serviceIds: string[];
    serviceExtraIds: string[]
}

export enum WaitListStatus {
    WAITING = 'waiting',
    CONTACTED = 'contacted',
    BOOKED = 'booked',
    CANCELLED = 'cancelled'
}