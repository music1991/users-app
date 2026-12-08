import { useErrorText, useTranslation } from "../i18n/I18nProvider";

type StatusMessageProps = {
  loading?: boolean;
  error?: string;
  loadingText?: string;
};

function StatusMessage({
  loading,
  error,
  loadingText,
}: StatusMessageProps) {
  const { t } = useTranslation();
  const errorText = useErrorText();
  if (loading) {
    return <p className="text-gray-500">{loadingText ?? t("common.loading")}</p>;
  }

  if (error) {
    return (
      <p className="text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
        {errorText(error)}
      </p>
    );
  }

  return null;
}

export default StatusMessage;