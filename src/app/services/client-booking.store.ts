import {
  patchState,
  signalStore,
  withComputed,
  withMethods,
  withState,
} from '@ngrx/signals';
import {
  Service,
  ServiceCatalog,
  ServiceGroup,
} from '../models/client-service.model';
import { computed, Signal } from '@angular/core';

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
  withComputed(({ services }) => ({
    selectedServiceCatalogs: computed(() => {
      let result: ServiceCatalog[] = [];
      services().forEach((sc: ServiceCatalog) => {
        let serviceGroup: ServiceGroup[] = [];
        sc.serviceGroups.forEach((sg: ServiceGroup) => {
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
      services().forEach((sc: ServiceCatalog) => {
        sc.serviceGroups.forEach((sg: ServiceGroup) =>
          sg.services.forEach((s: Service) => {
            if (s.selected) total += s.price;
          })
        );
      });
      return total;
    }),
    totalDuration: computed(() => {
      let total = 0;
      services().forEach((sc: ServiceCatalog) => {
        sc.serviceGroups.forEach((sg: ServiceGroup) =>
          sg.services.forEach((s: Service) => {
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
          .map((serviceCatalog: ServiceCatalog) => {
            return {
              ...serviceCatalog,
              serviceGroups: serviceCatalog.serviceGroups.map(
                (serviceGroup: ServiceGroup) => {
                  return {
                    ...serviceGroup,
                    services: serviceGroup.services.map((service: Service) => {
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
                    }),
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
