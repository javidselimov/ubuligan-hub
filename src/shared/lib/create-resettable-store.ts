import { create, type StateCreator, type StoreMutatorIdentifier } from "zustand";

type Resettable = { reset: () => void };

const resetters = new Set<() => void>();

/** Calls reset() on every registered store. */
export function resetAllStores(): void {
  resetters.forEach((reset) => reset());
}

export function registerResettable(reset: () => void): () => void {
  resetters.add(reset);
  return () => resetters.delete(reset);
}

export function createResettableStore<
  T extends Resettable,
  Mos extends [StoreMutatorIdentifier, unknown][] = [],
>(initializer: StateCreator<T, [], Mos>) {
  const useStore = create<T>()(initializer);
  registerResettable(() => useStore.getState().reset());
  return useStore;
}
