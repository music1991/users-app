import { createAvatar } from "@dicebear/core";
import { avataaars, bottts, pixelArt } from "@dicebear/collection";

export const AVATAR_STYLES = ["avataaars", "pixel-art", "bottts"] as const;
export type AvatarStyle = (typeof AVATAR_STYLES)[number];

export interface GeneratedAvatar {
  seed: string;
  dataUri: string;
}

type Options = { seed: string; size: number };

// Una funcion por estilo: cada coleccion tiene su propio tipo de opciones.
const RENDERERS: Record<AvatarStyle, (options: Options) => string> = {
  avataaars: (options) => createAvatar(avataaars, options).toDataUri(),
  "pixel-art": (options) => createAvatar(pixelArt, options).toDataUri(),
  bottts: (options) => createAvatar(bottts, options).toDataUri(),
};

const randomSeed = () => Math.random().toString(36).slice(2, 10);

/**
 * Genera `count` avatares SVG del estilo pedido. Las semillas que se pasan
 * se usan en orden; si faltan, se completan con semillas aleatorias.
 */
export function generateAvatars(
  style: AvatarStyle,
  count: number,
  seeds: string[] = []
): GeneratedAvatar[] {
  return Array.from({ length: count }, (_, index) => {
    const seed = seeds[index] ?? randomSeed();
    return { seed, dataUri: RENDERERS[style]({ seed, size: 128 }) };
  });
}
