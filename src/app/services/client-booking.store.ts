import { computed, inject } from '@angular/core';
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
import { StudioEmployeeStore } from './studio-employee.store';
import { UserRelationship } from './studio-employee.service';
import { StudioSetting } from '../models/studio-settings.model';

export interface StudioCustomPolicy {
  id: number;
  title: string;
  content?: string;
  needConsent: boolean;
  checked: boolean;
}

export type ClientBookingState = {
  employee: User | null;
  autoAssignedEmployeeId: string;
  selectableEmployee: User[];
  allServiceCatalogs: ClientServiceCatalog[];
  currentServiceCatalogs: ClientServiceCatalog[];
  servicesV2: ClientServiceV2[];
  date: Date;
  time: string;
  dateTime: Date | null;
  customerDetails: any;
  backendBooking: any;
  bookingTypeId: string;
  isLoadingTimeslots: boolean;
  customPolicies: StudioCustomPolicy[];
};

const initialState: ClientBookingState = {
  customerDetails: {},
  date: new Date(),
  dateTime: null,
  employee: null,
  autoAssignedEmployeeId: '',
  allServiceCatalogs: [],
  currentServiceCatalogs: [],
  servicesV2: [],
  time: '',
  backendBooking: null,
  bookingTypeId: '',
  selectableEmployee: [],
  isLoadingTimeslots: false,
  customPolicies: []
};

export const ClientBookingStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed(
    ({
      employee,
      autoAssignedEmployeeId,
      currentServiceCatalogs,
      servicesV2,
    }) => ({
      correctedSelectedServiceCatalogs: computed(() => {
        if (employee()?.id !== '0' || autoAssignedEmployeeId() === '')
          return currentServiceCatalogs();
        const selectedServiceIds = new Set();
        const selectedServiceExtraIds = new Set();
        for (const sc of currentServiceCatalogs()) {
          for (const sg of sc.serviceGroups) {
            for (const s of sg.services) {
              if (s.selected) {
                selectedServiceIds.add(s.id);
                for (const se of s?.serviceExtras ?? []) {
                  if (se.selected) selectedServiceExtraIds.add(se.id);
                }
              }
            }
          }
        }

        let result: ClientServiceCatalog[] = [];

        const correctServicesV2 = servicesV2().find(
          (e) => e.employee.id === autoAssignedEmployeeId()
        );

        if (correctServicesV2) {
          result = correctServicesV2.serviceCatalogs.map((sc) => ({
            ...sc,
            serviceGroups: sc.serviceGroups.map((sg) => ({
              ...sg,
              services: sg.services.map((s) => ({
                ...s,
                selected: selectedServiceIds.has(s.id),
                serviceExtras: s.serviceExtras?.map((se) => ({
                  ...se,
                  selected: selectedServiceExtraIds.has(se.id),
                })),
              })),
            })),
          }));
        }
        return result;
      }),
    })
  ),
  withComputed(
    ({
      currentServiceCatalogs,
      employee,
      autoAssignedEmployeeId,
      correctedSelectedServiceCatalogs,
    }) => ({
      selectedServiceCatalogs: computed(() => {
        let result: ClientServiceCatalog[] = [];
        let realizedClientServiceCatalogs: ClientServiceCatalog[] = [];
        if (employee()?.id !== '0' || autoAssignedEmployeeId() === '') {
          realizedClientServiceCatalogs = currentServiceCatalogs();
        } else {
          realizedClientServiceCatalogs = correctedSelectedServiceCatalogs();
        }
        for (const sc of realizedClientServiceCatalogs) {
          let serviceGroup: ClientServiceGroup[] = [];
          for (const sg of sc.serviceGroups) {
            const services = sg.services.filter((s) => s.selected);
            if (services.length) {
              serviceGroup.push({
                ...sg,
                services: services.map((s) => ({
                  ...s,
                  serviceExtras: s.serviceExtras?.filter((se) => se.selected),
                })),
              });
            }
          }
          if (serviceGroup.length) {
            result.push({
              ...sc,
              serviceGroups: serviceGroup,
            });
          }
        }

        return result;
      }),
    })
  ),
  withComputed(({ correctedSelectedServiceCatalogs }) => ({
    totalPrice: computed(() => {
      let total = 0;
      for (const sc of correctedSelectedServiceCatalogs()) {
        for (const sg of sc.serviceGroups) {
          for (const s of sg.services) {
            if (s.selected) total += s.price;
            const selectedServiceExtras = s.serviceExtras?.filter(
              (se) => se.selected
            );
            total +=
              selectedServiceExtras?.reduce(
                (prev, curr) => prev + curr.price,
                0
              ) ?? 0;
          }
        }
      }
      return total;
    }),
    totalDuration: computed(() => {
      let total = 0;
      for (const sc of correctedSelectedServiceCatalogs()) {
        for (const sg of sc.serviceGroups) {
          for (const s of sg.services) {
            if (s.selected) total += s.durationInMinutes;
            const selectedServiceExtras = s.serviceExtras?.filter(
              (se) => se.selected
            );
            total +=
              selectedServiceExtras?.reduce(
                (prev, curr) => prev + curr.durationInMinutes,
                0
              ) ?? 0;
          }
        }
      }
      return total;
    }),
  })),
  withComputed(({ customPolicies }) => ({
    allPoliciesComplied: computed(() => {
      for (const p of customPolicies()) if (p.needConsent && !p.checked) return false;
      return true;
    })
  })),
  withMethods((store) => {
    const studioEmployeeStore = inject(StudioEmployeeStore);
    return {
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
                serviceGroups: sc.serviceGroups.map(
                  (sg: ClientServiceGroup) => {
                    const correctSG = serviceGroupId === sg.id;
                    return {
                      ...sg,
                      services: correctSG
                        ? sg.services.map((s: ClientService) => {
                          const serviceIdMatched = serviceId === s.id;
                          const selectThisService =
                            serviceIdMatched && selected;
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
                  }
                ),
              };
            });
          return {
            ...state,
            currentServiceCatalogs: currentServiceCatalogs,
          };
        });
        this.copySelectionStateToServicesV2();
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
            currentServiceCatalogs: updatedServiceCatalogs,
          };
        });
        this.copySelectionStateToServicesV2();
      },
      copySelectionStateToServicesV2() {
        const employee = store.employee();
        if (!employee || employee.id === '0') {
          patchState(store, (state) => ({
            ...state,
            allServiceCatalogs: store.currentServiceCatalogs(),
          }));
        } else {
          patchState(store, (state) => ({
            ...state,
            servicesV2: store.servicesV2().map((cs2: ClientServiceV2) => {
              if (cs2.employee.id !== employee.id) {
                return {
                  ...cs2,
                };
              }
              return {
                ...cs2,
                serviceCatalogs: store.currentServiceCatalogs(),
              };
            }),
          }));
        }
        this.resetTime();
      },
      updateCurrentServiceCatalogs(services: ClientServiceCatalog[]) {
        patchState(store, (state) => ({
          ...state,
          currentServiceCatalogs: services,
        }));
      },
      updateAllServiceCatalogs(services: ClientServiceCatalog[]) {
        patchState(store, (state) => ({
          ...state,
          allServiceCatalogs: services,
        }));
      },
      updateServicesV2(services: ClientServiceV2[]) {
        patchState(store, (state) => ({
          ...state,
          servicesV2: services,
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
      updateAutoAssignedEmployeeId(employeeId: string) {
        patchState(store, (state) => ({
          ...state,
          autoAssignedEmployeeId: employeeId,
        }));
      },
      updateSelectableServices(employee: User) {
        let selectableServices: ClientServiceV2 | undefined;
        if (employee.id === '0') {
          selectableServices = {
            employee: employee,
            serviceCatalogs: store.allServiceCatalogs(),
          };
        } else {
          selectableServices = store
            .servicesV2()
            .find((cs) => cs.employee.id === employee.id);
        }
        if (selectableServices) {
          this.updateCurrentServiceCatalogs(selectableServices.serviceCatalogs);
        }
      },
      updateSelectableEmployees() {
        const selectableEmployee: User[] = [];
        const es: UserRelationship[] = studioEmployeeStore.employees();
        for (const ur of es) selectableEmployee.push(ur);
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
      setIsLoadingTimeslot(value: boolean) {
        patchState(store, (state) => ({
          ...state,
          isLoadingTimeslots: value,
        }));
      },
      initCustomPoliciesFromStudioSetting(studioSetting: StudioSetting | null | undefined) {
        if (!studioSetting) return;
        let parsedValue: any = JSON.parse(studioSetting.value);
        while (parsedValue && typeof parsedValue === 'string') {
          try {
            parsedValue = JSON.parse(parsedValue);
          } catch { break }
        }
        const customPolicies: StudioCustomPolicy[] = structuredClone(parsedValue);
        patchState(store, (state) => ({
          ...state,
          customPolicies: customPolicies.map((v, i) => ({ ...v, id: i }))
        }));
      },
      checkCustomPolicy(id: number, value: boolean) {
        patchState(store, (state) => ({
          ...state,
          customPolicies: state.customPolicies.map((e) => ({ ...e, checked: id === e.id ? value : e.checked }))
        }));
      }
    };
  })
);
