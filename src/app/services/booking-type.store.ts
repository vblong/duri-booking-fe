import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { BookingType } from '../models/booking-type.model';

export interface BookingTypeState {
  ids: string[];
  items: BookingType[];
}

const initialState: BookingTypeState = {
  ids: [],
  items: [],
};

export const BookingTypeStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withMethods((store) => ({
    reset() {
      patchState(store, () => initialState);
    },
    getByStudioId(id: string) {
      return store.items().filter((bt) => bt.studioId === id);
    },
    getById(id: string) {
      return store.items().find((bt) => bt.id === id);
    },
    add(bookingType: BookingType) {
      if (!store.ids().includes(bookingType.id)) {
        patchState(store, (state) => ({
          ids: [...state.ids, bookingType.id],
          items: [...state.items, bookingType],
        }));
      }
    },
    remove(bookingType: BookingType) {
      if (store.ids().includes(bookingType.id)) {
        patchState(store, (state) => ({
          ids: state.ids.filter((id) => id !== bookingType.id),
          items: state.items.filter((bt) => bt.id !== bookingType.id),
        }));
      }
    },
    removeById(btid: string) {
      if (store.ids().includes(btid)) {
        patchState(store, (state) => ({
          ids: state.ids.filter((id) => id !== btid),
          items: state.items.filter((bt) => bt.id !== btid),
        }));
      }
    },
    update(newValue: BookingType) {
      if (store.ids().includes(newValue.id)) {
        patchState(store, (state) => ({
          items: state.items.map((old: BookingType) => {
            if (newValue.id === old.id) return { ...newValue };
            return { ...old };
          }),
        }));
      }
    },
  }))
);
