import { useCallback, useSyncExternalStore } from "react";
import { createAvatarStore } from "./lib/avatarStore";

/** Store de la app: los avatares viven en el navegador (localStorage). */
export const avatarStore = createAvatarStore(window.localStorage);

/** Avatar actual del usuario; se actualiza en todos los componentes al cambiar. */
export function useAvatar(email: string | undefined | null): string | null {
  const getSnapshot = useCallback(
    () => (email ? avatarStore.get(email) : null),
    [email]
  );
  return useSyncExternalStore(avatarStore.subscribe, getSnapshot);
}
