// import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
// import { Service } from '../models/service.model';

// export interface ServiceState {
//   items: Service[];
// }

// const initialState: ServiceState = {
//   items: [],
// };

// export const ServiceStore = signalStore(
//   { providedIn: 'root' },
//   withState(initialState),
//   withMethods((store) => ({
//     setList(services: Service[]) {
//         patchState(store, (state) => ({
//           items: services,
//         }));
//       },
//       add(service: Service) {
//         patchState(store, (state) => ({
//           items: [...state.items, service],
//         }));
//       },
//       update(service: Service) {
//         patchState(store, (state) => ({
//           items: state.items.map((e) => {
//             if (e.id !== service.id) return e;
//             return service;
//           }),
//         }));
//       },
//       remove(category: Category) {
//         patchState(store, (state) => ({
//           items: state.items.filter((e) => e.id !== category.id),
//         }));
//       },
//   }))

// );
