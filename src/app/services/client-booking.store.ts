import { computed } from '@angular/core';
import {
  patchState,
  signalStore,
  withComputed,
  withMethods,
  withState,
} from '@ngrx/signals';
import {
  ClientServiceCatalog,
  ClientServiceGroup,
  ClientService,
} from '../models/client-service.model';

export type ClientBookingState = {
  employee: any;
  services: ClientServiceCatalog[];
  date: Date;
  time: string;
  customerDetails: any;
  backendBooking: any;
  bookingTypeId: string;
};

const initialState: ClientBookingState = {
  customerDetails: {},
  date: new Date(),
  employee: null,
  services: [],
  time: '',
  backendBooking: null,
  bookingTypeId: '',
};

export const ClientBookingStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed(({ services }) => ({
    selectedServiceCatalogs: computed(() => {
      let result: ClientServiceCatalog[] = [];
      services().forEach((sc: ClientServiceCatalog) => {
        let serviceGroup: ClientServiceGroup[] = [];
        sc.serviceGroups.forEach((sg: ClientServiceGroup) => {
          const services = sg.services.filter((s) => s.selected);
          if (services?.length) {
            serviceGroup.push({
              ...sg,
              services: services,
            });
          }
        });
        if (serviceGroup.length) {
          result.push({
            ...sc,
            serviceGroups: serviceGroup,
          });
        }
      });

      return result;
    }),
    totalPrice: computed(() => {
      let total = 0;
      services().forEach((sc: ClientServiceCatalog) => {
        sc.serviceGroups.forEach((sg: ClientServiceGroup) =>
          sg.services.forEach((s: ClientService) => {
            if (s.selected) total += s.price;
          })
        );
      });
      return total;
    }),
    totalDuration: computed(() => {
      let total = 0;
      services().forEach((sc: ClientServiceCatalog) => {
        sc.serviceGroups.forEach((sg: ClientServiceGroup) =>
          sg.services.forEach((s: ClientService) => {
            if (s.selected) total += s.durationInMinutes;
          })
        );
      });
      return total;
    }),
  })),
  withMethods((store) => ({
    toggleService(serviceGroupId: string, serviceId: string) {
      patchState(store, (state) => {
        const currentServiceCatalogs = store
          .services()
          .map((serviceCatalog: ClientServiceCatalog) => {
            return {
              ...serviceCatalog,
              serviceGroups: serviceCatalog.serviceGroups.map(
                (serviceGroup: ClientServiceGroup) => {
                  return {
                    ...serviceGroup,
                    services: serviceGroup.services.map(
                      (service: ClientService) => {
                        let currentValue = service.selected;
                        if (serviceGroup.id === serviceGroupId) {
                          if (service.id === serviceId) {
                            currentValue = !currentValue;
                          } else {
                            currentValue = false;
                          }
                        }
                        return {
                          ...service,
                          selected: currentValue,
                        };
                      }
                    ),
                  };
                }
              ),
            };
          });
        return {
          ...state,
          services: currentServiceCatalogs,
        };
      });
    },
    updateServices(services: ClientServiceCatalog[]) {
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
    updateBookingTypeId(bookingTypeId: string) {
      patchState(store, (state) => ({
        ...state,
        bookingTypeId: bookingTypeId,
      }));
    },
  }))
);
