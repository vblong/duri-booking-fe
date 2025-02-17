import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { ServiceCatalog } from '../models/client-service.model';

export type ClientBookingState = {
  employee: any;
  services: ServiceCatalog[];
  date: Date;
  time: string;
  customerDetails: any;
  backendBooking: any;
};

const initialState: ClientBookingState = {
  customerDetails: {},
  date: new Date(),
  employee: null,
  services: [],
  time: '',
  backendBooking: null,
};
export const ClientBookingStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withMethods((store) => ({
    updateServices(services: ServiceCatalog[]) {
      patchState(store, (state) => ({
        ...state,
        services: services,
      }));
    },
    updateDate(date: Date) {
      patchState(store, (state) => ({
        ...state,
        date: date,
      }));
    },
    updateTime(time: string) {
      patchState(store, (state) => ({
        ...state,
        time: time,
      }));
    },
    updateEmployee(employee: any) {
      patchState(store, (state) => ({
        ...state,
        employee: employee,
      }));
    },
    updateCustomerDetails(customerDetails: {}) {
      patchState(store, (state) => ({
        ...state,
        customerDetails: customerDetails,
      }));
    },
    updateBackendBooking(backendObject: any) {
      patchState(store, (state) => ({
        ...state,
        backendBooking: backendObject,
      }));
    },
  }))
);
