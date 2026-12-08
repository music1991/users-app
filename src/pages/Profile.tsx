import { useAuth } from "../context/AuthContext";
import StudyModal from "../components/StudyModal";
import AddressModal from "../components/AddressModal";
import UserSummaryCard from "../components/UserSummaryCard";
import AddressSection from "../components/AddressSection";
import StudiesSection from "../components/StudiesSection";
import StatusMessage from "../components/StatusMessage";
import ConfirmModal from "../components/ConfirmModal";
import PasswordModal from "../components/PasswordModal";
import EmailModal from "../components/EmailModal";
import { useStudies } from "../hooks/useStudies";
import { useAddress } from "../hooks/useAddress";
import { useProfile } from "../hooks/useProfile";
import { usePassword } from "../hooks/usePassword";
import { useUserUpdate } from "../hooks/useUserUpdate";
import { OwnerType, ResourceOwner } from "../types/auth";
import { UserRole } from "../types/user";
import { Camera, Mail } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import UserAvatar from "../features/avatar/components/UserAvatar";
import AvatarEditor from "../features/avatar/components/AvatarEditor";
import { useRoleLabel, useTranslation } from "../i18n/I18nProvider";

function Profile() {
  const { user: authUser } = useAuth();
  const { t } = useTranslation();
  const roleLabel = useRoleLabel();
  const owner: ResourceOwner = { type: OwnerType.Me };
  const addressesHydrated = useRef(false);
  const studiesHydrated = useRef(false);
  const [isAvatarEditorOpen, setIsAvatarEditorOpen] = useState(false);

  const {
    profile,
    loading: profileLoading,
    error: profileError,
    updateProfileField,
  } = useProfile({ owner });

  const {
    handleUpdateEmail,
    isUpdating,
    isEmailModalOpen,
    handleOpenEmailModal,
    handleCloseEmailModal,
  } = useUserUpdate(profile?.id, updateProfileField, profile?.email);

  const {
    isPasswordModalOpen,
    isUpdatingPassword,
    handleOpenPasswordModal,
    handleClosePasswordModal,
    handleUpdatePassword,
  } = usePassword(profile?.email ?? "", authUser?.role === UserRole.Admin);

  const {
    studies,
    setStudies,
    loading: studiesLoading,
    error: studiesError,
    isStudyModalOpen,
    selectedStudy,
    isDeleteStudyModalOpen,
    studyToDelete,
    isDeletingStudy,
    handleAddStudy,
    handleEditStudy,
    handleSaveStudy,
    handleDeleteStudy,
    handleCloseStudyModal,
    handleCloseDeleteStudyModal,
    handleConfirmDeleteStudy,
  } = useStudies({ owner });

  const {
    addresses,
    setAddresses,
    addressToEdit,
    loading: addressLoading,
    error: addressError,
    isAddressModalOpen,
    isDeleteAddressModalOpen,
    isDeletingAddress,
    handleOpenAddressModal,
    handleCloseAddressModal,
    handleSaveAddress,
    handleDeleteAddress,
    handleCloseDeleteAddressModal,
    handleConfirmDeleteAddress,
  } = useAddress({ owner });

  useEffect(() => {
    if (!addressesHydrated.current && profile?.addresses) {
      setAddresses(profile.addresses);
      addressesHydrated.current = true;
    }
  }, [profile?.addresses, setAddresses]);

  useEffect(() => {
    if (!studiesHydrated.current && profile?.studies) {
      setStudies(profile.studies);
      studiesHydrated.current = true;
    }
  }, [profile?.studies, setStudies]);

  return (
    <>
      <div className="bg-white rounded-2xl shadow-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">{t("profile.title")}</h2>

          {!profileLoading && !profileError && (
            <button
              onClick={handleOpenPasswordModal}
              className="text-sm font-semibold bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors"
            >
              {t("profile.changePassword")}
            </button>
          )}
        </div>

        <StatusMessage
          loading={profileLoading}
          error={profileError}
          loadingText={t("profile.loading")}
        />

        {!profileLoading && !profileError && profile && (
          <div className="space-y-10">
            <div className="flex flex-col sm:flex-row items-center gap-5">
              <UserAvatar email={profile.email} size="lg" />
              <div className="text-center sm:text-left space-y-2 min-w-0">
                <p className="text-lg font-semibold text-gray-800 truncate">{profile.email}</p>
                <button
                  onClick={() => setIsAvatarEditorOpen(true)}
                  className="inline-flex items-center gap-2 px-3 py-1.5 border border-gray-300 rounded-lg text-xs font-semibold hover:bg-gray-50 transition text-gray-700"
                >
                  <Camera size={14} />
                  {t("profile.changePhoto")}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <UserSummaryCard
                label={t("fields.email")}
                value={profile.email}
                button={
                  <button
                    onClick={handleOpenEmailModal}
                    className="flex items-center gap-2 px-3 py-1.5 border border-gray-300 rounded-lg text-xs font-semibold hover:bg-gray-50 transition text-gray-700"
                  >
                    <Mail size={14} />
                    {t("common.edit")}
                  </button>
                }
              />

              <UserSummaryCard
                label={t("fields.role")}
                value={roleLabel(profile.role)}
              />
            </div>

            <div className="space-y-4">
              <StatusMessage
                loading={addressLoading}
                error={addressError}
                loadingText={t("addresses.loading")}
              />
              {!addressLoading && !addressError && (
                <AddressSection
                  addresses={addresses}
                  subtitle=""
                  onAdd={() => handleOpenAddressModal()}
                  onEdit={(address) => handleOpenAddressModal(address)}
                  onDelete={handleDeleteAddress}
                />
              )}
            </div>

            <div className="space-y-4">
              <StatusMessage
                loading={studiesLoading}
                error={studiesError}
                loadingText={t("studies.loading")}
              />
              {!studiesLoading && !studiesError && (
                <StudiesSection
                  studies={studies}
                  subtitle=""
                  onAdd={handleAddStudy}
                  onEdit={handleEditStudy}
                  onDelete={handleDeleteStudy}
                />
              )}
            </div>
          </div>
        )}
      </div>

      {profile && (
        <AvatarEditor
          email={profile.email}
          isOpen={isAvatarEditorOpen}
          onClose={() => setIsAvatarEditorOpen(false)}
        />
      )}

      <EmailModal
        isOpen={isEmailModalOpen}
        onClose={handleCloseEmailModal}
        onSave={handleUpdateEmail}
        currentEmail={profile?.email ?? ""}
        isLoading={isUpdating}
      />

      <PasswordModal
        isOpen={isPasswordModalOpen}
        onClose={handleClosePasswordModal}
        onSave={handleUpdatePassword}
        isLoading={isUpdatingPassword}
        isAdmin={authUser?.role === UserRole.Admin}
        isOwnProfile={authUser?.email === profile?.email}
      />

      <StudyModal
        isOpen={isStudyModalOpen}
        onClose={handleCloseStudyModal}
        onSave={handleSaveStudy}
        studyToEdit={selectedStudy}
      />

      <AddressModal
        isOpen={isAddressModalOpen}
        onClose={handleCloseAddressModal}
        onSave={handleSaveAddress}
        addressToEdit={addressToEdit}
        userId={null}
      />

      <ConfirmModal
        isOpen={isDeleteStudyModalOpen}
        title={t("studies.deleteTitle")}
        message={
          studyToDelete
            ? t("common.confirmDeleteNamed", { name: studyToDelete.title })
            : t("studies.deleteConfirm")
        }
        confirmText={t("common.delete")}
        onClose={handleCloseDeleteStudyModal}
        onConfirm={handleConfirmDeleteStudy}
        isLoading={isDeletingStudy}
      />

      <ConfirmModal
        isOpen={isDeleteAddressModalOpen}
        title={t("addresses.deleteTitle")}
        message={t("addresses.deleteConfirm")}
        confirmText={t("common.delete")}
        onClose={handleCloseDeleteAddressModal}
        onConfirm={handleConfirmDeleteAddress}
        isLoading={isDeletingAddress}
      />
    </>
  );
}

export default Profile;