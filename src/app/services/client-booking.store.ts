import { computed } from '@angular/core';
import {
  patchState,
  signalStore,
  withComputed,
  withMethods,
  withState,
} from '@ngrx/signals';
import {
  ClientService,
  ClientServiceCatalog,
  ClientServiceExtra,
  ClientServiceGroup,
  ClientServiceV2,
} from '../models/client-service.model';
import { User } from '../models/user.model';

export type ClientBookingState = {
  employee: User | null;
  selectableEmployee: User[];
  currentServiceCatalogs: ClientServiceCatalog[];
  servicesV2: ClientServiceV2[];
  date: Date;
  time: string;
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
  currentServiceCatalogs: [],
  servicesV2: [],
  time: '',
  backendBooking: null,
  bookingTypeId: '',
  selectableEmployee: [],
};

export const ClientBookingStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed(({ currentServiceCatalogs, employee }) => ({
    selectedServiceCatalogs: computed(() => {
      let result: ClientServiceCatalog[] = [];
      currentServiceCatalogs().forEach((sc: ClientServiceCatalog) => {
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
      currentServiceCatalogs().forEach((sc: ClientServiceCatalog) => {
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
      currentServiceCatalogs().forEach((sc: ClientServiceCatalog) => {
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
          .currentServiceCatalogs()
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
          .currentServiceCatalogs()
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
    updateCurrentServiceCatalogs(services: ClientServiceCatalog[]) {
      patchState(store, (state) => ({
        ...state,
        currentServiceCatalogs: services,
      }));
    },
    updateServicesV2(services: ClientServiceV2[]) {
      patchState(store, (state) => ({
        ...state,
        servicesV2: services,
      }));
      this.updateSelectableEmployees();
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
    selectEmployee(employee: User | null) {
      patchState(store, (state) => ({
        ...state,
        employee: employee,
      }));
    },
    updateSelectableServices(employee: User) {
      const selectableServices = store
        .servicesV2()
        .find((cs) => cs.employee.id === employee.id);
      if (selectableServices) {
        this.updateCurrentServiceCatalogs(selectableServices.serviceCatalogs);
      }
    },
    updateSelectableEmployees() {
      const v2 = store.servicesV2();
      const selectableEmployee: User[] = [];
      v2.forEach((cs: ClientServiceV2) => {
        if (cs.serviceCatalogs.length)
          selectableEmployee.push({ ...cs.employee });
      });
      console.log('oaky the v2 are', v2);
      console.log('okay patching this', selectableEmployee);
      patchState(store, (state) => ({
        ...state,
        selectableEmployee: selectableEmployee,
      }));
    },
    resetTime() {
      patchState(store, (state) => ({
        ...state,
        date: new Date(),
        time: '',
        dateTime: null,
      }));
    },
  }))
);
