import { UserRelationship } from '../services/studio-employee.service';
import { BaseModel } from './base.model';
import { BookingType } from './booking-type.model';
import { ClientServiceCatalog } from './client-service.model';
import { ServiceCatalog } from './service-catalog.model';
import { Studio } from './studio.model';
import { User } from './user.model';

export enum BookingPaymentStatus {
    OPEN = 'open',
    PENDING = 'pending',
    ERROR = 'error',
    COMPLETE = 'complete',
}
export enum BookingStatus {
    OPEN = 'open',
    CANCEL = 'cancel',
}
export enum BookingCancellationReason {
    PRICE = 'price',
    SCHEDULE_CONFLICT = 'schedule_conflict',
    FOUND_ALTERNATIVE = 'found_alternative',
    NO_LONGER_NEEDED = 'no_longer_needed',
    OTHER = 'other',
}
export interface Booking extends BaseModel {
    id: string;
    customerId: number;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    customerNotes: string;
    bookingTime: Date;
    bookingEndTime: Date;
    bookingDurationInMinutes: number;
    bookingTotalPrice: number;
    paymentType: string;
    paymentStatus: BookingPaymentStatus;
    status: BookingStatus;
    createdBy: string;
    employeeId: string;
    bookingTypeId: string;
    dynamicEmployee: boolean;
    language: string;
    cancellationReason: BookingCancellationReason;
    cancellationNote: string;
    serviceCatalogs: ClientServiceCatalog[];
    employee: User;
    studio?: Studio;
    bookingType?: BookingType;
}
