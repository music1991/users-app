import { AVATAR_STYLES, generateAvatars } from "./avatarGenerator";

describe("generateAvatars", () => {
  test("devuelve la cantidad pedida de avatares distintos", () => {
    const avatars = generateAvatars("avataaars", 6);

    expect(avatars).toHaveLength(6);
    expect(new Set(avatars.map((a) => a.dataUri)).size).toBe(6);
    avatars.forEach((a) => expect(a.dataUri).toMatch(/^data:image\/svg\+xml/));
  });

  test("la misma semilla y estilo generan el mismo avatar", () => {
    const [first] = generateAvatars("bottts", 1, ["semilla-fija"]);
    const [second] = generateAvatars("bottts", 1, ["semilla-fija"]);

    expect(first.dataUri).toBe(second.dataUri);
  });

  test("con la misma semilla, cada estilo genera un avatar diferente", () => {
    const uris = AVATAR_STYLES.map(
      (style) => generateAvatars(style, 1, ["misma"])[0].dataUri
    );

    expect(new Set(uris).size).toBe(AVATAR_STYLES.length);
  });
});
