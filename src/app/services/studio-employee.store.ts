import {
  patchState,
  signalStore,
  withComputed,
  withMethods,
  withState,
} from '@ngrx/signals';
import { StudioEmployeeRole } from '../models/studio-employee.model';
import { UserRelationship } from './studio-employee.service';
import { computed } from '@angular/core';

export type StudioEmployeeState = {
  employees: UserRelationship[];
  currentRole: StudioEmployeeRole;
};

const initialState: StudioEmployeeState = {
  employees: [],
  currentRole: StudioEmployeeRole.observer,
};
export const StudioEmployeeStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed(({ currentRole }) => ({
    // TODO Role Permission release:
    // Remove this function computed canManageBooking
    canManageBooking: computed(() => {
      return [StudioEmployeeRole.owner, StudioEmployeeRole.manager].includes(
        currentRole(),
      );
    }),
  })),
  withMethods((store) => ({
    reset() {
      patchState(store, () => initialState);
    },
    setEmployees(employees: UserRelationship[]) {
      patchState(store, (state) => ({
        ...state,
        employees: employees,
      }));
    },
    setCurrentRole(role: StudioEmployeeRole) {
      patchState(store, (state) => ({
        ...state,
        currentRole: role,
      }));
    },
  })),
);
