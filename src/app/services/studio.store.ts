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
    reset() {
      patchState(store, () => initialState);
    },
    setStudios(studio: Studio[]) {
      patchState(store, () => ({
        studios: studio,
      }));
    },
    updateActive(id: string) {
      const studio = store.studios().find((s) => s.id === id);
      if (studio) {
        localStorage.setItem('activeStudioId', id);
        patchState(store, (state) => ({
          ...state,
          activeId: id,
        }));
      }
    },
    addStudio(studio: Studio) {
      patchState(store, (state) => {
        if (state.studios.some((e) => e.id === studio.id)) return { ...state };
        return {
          studios: [...state.studios, studio],
        };
      });
    },
    setActive(id: string) {
      patchState(store, (state) => ({
        ...state,
        activeId: id,
      }));
    },
    getActive() {
      if (!store.activeId()) return null;
      return store.studios().find((s) => s.id === store.activeId());
    },
    updateStudio(id: string, studio: Studio) {
      patchState(store, (state) => ({
        ...state,
        studios: state.studios.map(e => {
          if (e.id === id) return studio;
          return e;
        })
      }))
    }
  })),
);
