import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { StudioEmployeeRole } from '../models/studio-employee.model';
import { UserRelationship } from './studio-employee.service';

export type StudioEmployeeState = {
  employees: UserRelationship[];
  currentEmployee: UserRelationship | null;
};

const initialState: StudioEmployeeState = {
  employees: [],
  currentEmployee: null,
};
export const StudioEmployeeStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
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
    setCurrentEmployee(employee: UserRelationship | null) {
      patchState(store, (state) => ({
        ...state,
        currentEmployee: employee,
      }));
    },
  })),
);
