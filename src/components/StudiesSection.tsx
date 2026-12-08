import { Study } from "../types/study";
import SectionCard from "./SectionCard";
import SectionHeader from "./SectionHeader";
import StudyItemCard from "./StudyItemCard";
import { useTranslation } from "../i18n/I18nProvider";

type StudiesSectionProps = {
  studies: Study[];
  subtitle: string;
  onAdd?: () => void;
  onEdit?: (id: number) => void;
  onDelete?: (id: number) => void;
  readOnly?: boolean;
};

function StudiesSection({
  studies,
  subtitle,
  onAdd,
  onEdit,
  onDelete,
  readOnly = false,
}: StudiesSectionProps) {
  const { t } = useTranslation();
  return (
    <SectionCard>
      <SectionHeader
        title={t("studies.title")}
        subtitle={subtitle}
        onAction={onAdd}
        isEdit={false}
      />

      {studies.length > 0 ? (
        <div className="space-y-4">
          {studies.map((study) => (
            <StudyItemCard
              key={study.id}
              study={study}
              onEdit={onEdit}
              onDelete={onDelete}
              readOnly={readOnly}
            />
          ))}
        </div>
      ) : (
        <p className="text-gray-500 italic py-4">
            {t("studies.empty")}
          </p>
      )}
    </SectionCard>
  );
}

export default StudiesSection;