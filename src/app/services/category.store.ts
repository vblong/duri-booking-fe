import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { Category } from '../models/category.model';

export interface CategoryState {
  items: Category[];
}

const initialState: CategoryState = {
  items: [],
};

export const CategoryStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withMethods((store) => ({
    reset() {
      patchState(store, () => initialState);
    },
    setList(categories: Category[]) {
      patchState(store, (state) => ({
        items: categories,
      }));
    },
    add(category: Category) {
      patchState(store, (state) => ({
        items: [...state.items, category],
      }));
    },
    update(category: Category) {
      patchState(store, (state) => ({
        items: state.items.map((e) => {
          if (e.id !== category.id) return e;
          return category;
        }),
      }));
    },
    remove(category: Category) {
      patchState(store, (state) => ({
        items: state.items.filter((e) => e.id !== category.id),
      }));
    },
  }))
);
