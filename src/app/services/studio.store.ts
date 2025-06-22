import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { Studio } from '../models/studio.model';

export interface StudioState {
  studios: Studio[];
  activeId: string | null;
}

const initialState: StudioState = {
  activeId: null,
  studios: [],
};

export const StudioStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withMethods((store) => ({
    updateStudios(studio: Studio[]) {
      patchState(store, () => ({
        studios: studio,
      }));
    },
    updateActive(id: string) {
      const studio = store.studios().find((s) => s.id === id);
      if (studio)
        patchState(store, () => ({
          activeId: id,
        }));
    },
    getActive() {
      if (!store.activeId()) return null;
      return store.studios().find((s) => s.id === store.activeId());
    },
  }))
);
