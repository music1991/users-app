import { LANGUAGES, useTranslation } from "./I18nProvider";

function LanguageSelector({ className = "" }: { className?: string }) {
  const { language, setLanguage, t } = useTranslation();

  return (
    <div
      role="group"
      aria-label={t("language.label")}
      className={`inline-flex rounded-xl bg-gray-100 p-1 ${className}`}
    >
      {LANGUAGES.map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => setLanguage(option)}
          aria-label={t(`language.${option}`)}
          aria-pressed={language === option}
          className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
            language === option
              ? "bg-white text-gray-900 shadow-sm"
              : "text-gray-500 hover:text-gray-800"
          }`}
        >
          {option.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

export default LanguageSelector;
