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
  ClientServiceExtra,
} from '../models/client-service.model';

export type ClientBookingState = {
  employee: any;
  services: ClientServiceCatalog[];
  date: Date; // TODO
  time: string; // TODO
  // Clean up above `date` & `time` variable since we use `dateTime`
  dateTime: Date | null;
  customerDetails: any;
  backendBooking: any;
  bookingTypeId: string;
};

const initialState: ClientBookingState = {
  customerDetails: {},
  date: new Date(),
  dateTime: null,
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
              services: services.map((s) => {
                const serviceExtras = s.serviceExtras?.filter(
                  (se) => se.selected
                );
                return {
                  ...s,
                  serviceExtras: serviceExtras,
                };
              }),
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
            const selectedServiceExtras = s.serviceExtras?.filter(
              (se) => se.selected
            );
            total +=
              selectedServiceExtras?.reduce(
                (prev, curr) => prev + curr.price,
                0
              ) ?? 0;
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
            const selectedServiceExtras = s.serviceExtras?.filter(
              (se) => se.selected
            );
            total +=
              selectedServiceExtras?.reduce(
                (prev, curr) => prev + curr.durationInMinutes,
                0
              ) ?? 0;
          })
        );
      });
      return total;
    }),
  })),
  withMethods((store) => ({
    reset() {
      patchState(store, () => initialState);
    },
    toggleService(
      serviceGroupId: string,
      serviceId: string,
      serviceExtraIds: string[],
      selected: boolean
    ) {
      patchState(store, (state) => {
        const currentServiceCatalogs = store
          .services()
          .map((sc: ClientServiceCatalog) => {
            return {
              ...sc,
              serviceGroups: sc.serviceGroups.map((sg: ClientServiceGroup) => {
                const correctSG = serviceGroupId === sg.id;
                return {
                  ...sg,
                  services: correctSG
                    ? sg.services.map((s: ClientService) => {
                        const serviceIdMatched = serviceId === s.id;
                        const selectThisService = serviceIdMatched && selected;
                        return {
                          ...s,
                          selected: selectThisService,
                          serviceExtras: s.serviceExtras?.map(
                            (se: ClientServiceExtra) => {
                              return {
                                ...se,
                                selected: selectThisService
                                  ? serviceExtraIds.includes(se.id)
                                  : false,
                              };
                            }
                          ),
                        };
                      })
                    : sg.services,
                };
              }),
            };
          });
        return {
          ...state,
          services: currentServiceCatalogs,
        };
      });
    },
    updateSelectedServiceExtra(serviceId: string, serviceExtraIds: string[]) {
      patchState(store, (state) => {
        const updatedServiceCatalogs = store
          .services()
          .map((sc: ClientServiceCatalog) => ({
            ...sc,
            serviceGroups: sc.serviceGroups.map((sg: ClientServiceGroup) => ({
              ...sg,
              services: sg.services.map((s: ClientService) => ({
                ...s,
                serviceExtras: s.serviceExtras?.map(
                  (se: ClientServiceExtra) => {
                    if (serviceId !== s.id) return { ...se };
                    return {
                      ...se,
                      selected: serviceExtraIds.includes(se.id),
                    };
                  }
                ),
              })),
            })),
          }));
        return {
          ...state,
          services: updatedServiceCatalogs,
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
    updateDateTime(date: Date | null) {
      patchState(store, (state) => ({
        ...state,
        dateTime: date,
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
