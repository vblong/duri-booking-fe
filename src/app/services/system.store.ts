import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';

export interface SystemState {
  sideBarOpen: boolean;
}

const initialState: SystemState = {
  sideBarOpen: false,
};

export const SystemStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withMethods((store) => {
    return {
      reset() {
        patchState(store, () => initialState);
      },
      setSidebarOpen(open: boolean) {
        patchState(store, () => ({
          sideBarOpen: open,
        }));
      },
    };
  })
);
