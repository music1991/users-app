import { createAvatarStore } from "./avatarStore";

const PHOTO_A = "data:image/png;base64,AAA";
const PHOTO_B = "data:image/png;base64,BBB";

const memoryStorage = () => {
  const data = new Map<string, string>();
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  };
};

describe("avatarStore", () => {
  test("devuelve null si el usuario no tiene avatar", () => {
    const store = createAvatarStore(memoryStorage());
    expect(store.get("ana@mail.com")).toBeNull();
  });

  test("guarda y recupera el avatar de cada usuario por separado", () => {
    const store = createAvatarStore(memoryStorage());
    store.save("ana@mail.com", PHOTO_A);
    store.save("beto@mail.com", PHOTO_B);

    expect(store.get("ana@mail.com")).toBe(PHOTO_A);
    expect(store.get("beto@mail.com")).toBe(PHOTO_B);
  });

  test("no distingue mayusculas en el email", () => {
    const store = createAvatarStore(memoryStorage());
    store.save("Ana@Mail.com", PHOTO_A);
    expect(store.get("ana@mail.com")).toBe(PHOTO_A);
  });

  test("al borrar, el usuario vuelve a no tener avatar y los demas no cambian", () => {
    const store = createAvatarStore(memoryStorage());
    store.save("ana@mail.com", PHOTO_A);
    store.save("beto@mail.com", PHOTO_B);

    store.remove("ana@mail.com");

    expect(store.get("ana@mail.com")).toBeNull();
    expect(store.get("beto@mail.com")).toBe(PHOTO_B);
  });

  test("avisa a los suscriptores cuando cambia un avatar", () => {
    const store = createAvatarStore(memoryStorage());
    const listener = jest.fn();
    const unsubscribe = store.subscribe(listener);

    store.save("ana@mail.com", PHOTO_A);
    store.remove("ana@mail.com");
    unsubscribe();
    store.save("ana@mail.com", PHOTO_B);

    expect(listener).toHaveBeenCalledTimes(2);
  });

  test("al cambiar el email, el avatar pasa a la nueva cuenta", () => {
    const store = createAvatarStore(memoryStorage());
    store.save("ana@mail.com", PHOTO_A);

    store.rename("ana@mail.com", "ana.nueva@mail.com");

    expect(store.get("ana.nueva@mail.com")).toBe(PHOTO_A);
    expect(store.get("ana@mail.com")).toBeNull();
  });

  test("cambiar el email de un usuario sin avatar no crea uno", () => {
    const store = createAvatarStore(memoryStorage());
    store.rename("ana@mail.com", "ana.nueva@mail.com");
    expect(store.get("ana.nueva@mail.com")).toBeNull();
  });
});
