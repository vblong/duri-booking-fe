import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { CustomerTag } from '../models/customer.model';

export interface CustomerTagState {
    ids: number[];
    items: CustomerTag[];
}

const initialState: CustomerTagState = {
    ids: [],
    items: [],
};
export const CustomerTagStore = signalStore(
    { providedIn: 'root' },
    withState(initialState),
    withMethods((store) => ({
        reset() {
            patchState(store, () => initialState);
        },
        getByStudioId(id: string) {
            return store.items().filter((ct) => ct.storeId === id);
        },
        set(input: CustomerTag[]) {
            patchState(store, () => ({
                ids: input.map((i) => i.id),
                items: [...input],
            }));
        },
        getById(id: number) {
            return store.items().find((ct) => ct.id === id);
        },
        add(ct: CustomerTag) {
            if (!store.ids().includes(ct.id)) {
                patchState(store, (state) => ({
                    ids: [...state.ids, ct.id],
                    items: [...state.items, ct],
                }));
            }
        },
        remove(ct: CustomerTag) {
            if (store.ids().includes(ct.id)) {
                patchState(store, (state) => ({
                    ids: state.ids.filter((id) => id !== ct.id),
                    items: state.items.filter((bt) => bt.id !== ct.id),
                }));
            }
        },
        removeById(ctid: number) {
            if (store.ids().includes(ctid)) {
                patchState(store, (state) => ({
                    ids: state.ids.filter((id) => id !== ctid),
                    items: state.items.filter((bt) => bt.id !== ctid),
                }));
            }
        },
        update(newValue: CustomerTag) {
            if (store.ids().includes(newValue.id)) {
                patchState(store, (state) => ({
                    items: state.items.map((old: CustomerTag) => {
                        if (newValue.id === old.id) return { ...newValue };
                        return { ...old };
                    }),
                }));
            }
        },
    })),
);
