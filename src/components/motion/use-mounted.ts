import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

/** Returns true after hydration on the client, false during SSR. */
export function useMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}
