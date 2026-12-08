import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { es, Dictionary, TranslationKey } from "./dictionaries/es";
import { en } from "./dictionaries/en";
import { de } from "./dictionaries/de";

export const LANGUAGES = ["es", "en", "de"] as const;
export type Language = (typeof LANGUAGES)[number];
export type { TranslationKey };

const DICTIONARIES: Record<Language, Dictionary> = { es, en, de };
const STORAGE_KEY = "language";

type Vars = Record<string, string | number>;

export interface I18n {
  language: Language;
  setLanguage: (language: Language) => void;
  /** Traduce una clave; `{nombre}` en el texto se reemplaza con `vars.nombre`. */
  t: (key: TranslationKey, vars?: Vars) => string;
}

const isLanguage = (value: unknown): value is Language =>
  LANGUAGES.includes(value as Language);

export const isTranslationKey = (value: string): value is TranslationKey =>
  Object.prototype.hasOwnProperty.call(es, value);

const translate = (language: Language) => (key: TranslationKey, vars?: Vars) => {
  const text = DICTIONARIES[language][key] ?? key;
  return vars
    ? text.replace(/\{(\w+)\}/g, (match, name) => String(vars[name] ?? match))
    : text;
};

const readStoredLanguage = (): Language => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (isLanguage(stored)) return stored;
  } catch {
    // localStorage bloqueado: se usa el idioma por defecto.
  }
  return "es";
};

// Sin provider (por ejemplo, en tests de un componente aislado) la app habla español.
const I18nContext = createContext<I18n>({
  language: "es",
  setLanguage: () => {},
  t: translate("es"),
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(readStoredLanguage);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Si no se puede guardar, el cambio vale solo para esta sesión.
    }
  }, []);

  const value = useMemo(
    () => ({ language, setLanguage, t: translate(language) }),
    [language, setLanguage]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export const useTranslation = () => useContext(I18nContext);

/** Nombre del rol en el idioma actual; si la API manda un rol desconocido, se muestra tal cual. */
export const useRoleLabel = () => {
  const { t } = useTranslation();
  return (role: string) => {
    const key = `roles.${role}`;
    return isTranslationKey(key) ? t(key) : role;
  };
};

/**
 * Los esquemas de yup guardan claves de traducción como mensajes; este helper
 * las traduce al mostrarlas y deja pasar cualquier otro texto tal cual.
 */
export const useErrorText = () => {
  const { t } = useTranslation();
  return (message?: string) =>
    message && isTranslationKey(message) ? t(message) : message;
};
