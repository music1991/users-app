export type AvatarStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export interface AvatarStore {
  /** Avatar del usuario como data URL, o null si no tiene. */
  get(email: string): string | null;
  save(email: string, dataUrl: string): void;
  remove(email: string): void;
  /** Mueve el avatar cuando el usuario cambia su email. */
  rename(fromEmail: string, toEmail: string): void;
  /** Se llama ante cada cambio; devuelve la funcion para desuscribirse. */
  subscribe(listener: () => void): () => void;
}

const keyFor = (email: string) => `avatar:${email.trim().toLowerCase()}`;

/**
 * Guarda un avatar por usuario. El almacenamiento se inyecta para poder
 * usar localStorage en la app y uno en memoria en los tests.
 */
export function createAvatarStore(storage: AvatarStorage): AvatarStore {
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach((listener) => listener());

  return {
    get: (email) => storage.getItem(keyFor(email)),
    save: (email, dataUrl) => {
      storage.setItem(keyFor(email), dataUrl);
      notify();
    },
    remove: (email) => {
      storage.removeItem(keyFor(email));
      notify();
    },
    rename: (fromEmail, toEmail) => {
      const dataUrl = storage.getItem(keyFor(fromEmail));
      if (dataUrl === null) return;
      storage.setItem(keyFor(toEmail), dataUrl);
      storage.removeItem(keyFor(fromEmail));
      notify();
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
