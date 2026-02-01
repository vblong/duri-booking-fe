import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { StudioSetting } from '../models/studio-settings.model';

export type StudioSettingState = {
  studioId: string;
  settings: StudioSetting[];
};

const initialState: StudioSettingState = {
  studioId: '',
  settings: [],
};

export const StudioSettingsStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withMethods((store) => ({
    reset() {
      patchState(store, () => initialState);
    },
    setSettings(studioId: string, settings: StudioSetting[]) {
      patchState(store, (state) => ({
        ...state,
        studioId,
        settings,
      }));
    },
    addSetting(setting: StudioSetting) {
      patchState(store, (state) => ({
        ...state,
        settings: [...state.settings, setting],
      }));
    },
    removeSetting(key: string) {
      patchState(store, (state) => ({
        ...state,
        settings: state.settings.filter((e) => e.key !== key),
      }));
    },
    getSetting(key: string) {
      return store.settings().find((e) => e.key === key);
    },
  })),
);
