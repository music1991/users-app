import { useState } from 'react';
import { UserProfile, UserRole } from '../types/user';
import { userService } from '../api/userApi';
import { toast } from 'react-toastify';
import { avatarStore } from '../features/avatar/useAvatar';
import { useTranslation } from "../i18n/I18nProvider";

type UpdateProfileField = <K extends keyof UserProfile>(
  key: K,
  value: UserProfile[K]
) => void;

export const useUserUpdate = (
  userId: number | undefined,
  updateProfileField?: UpdateProfileField,
  currentEmail?: string
) => {
  const [isUpdating, setIsUpdating] = useState(false);
  const { t } = useTranslation();

  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);

  const handleOpenEmailModal = () => setIsEmailModalOpen(true);
  const handleCloseEmailModal = () => setIsEmailModalOpen(false);

  const handleOpenRoleModal = () => setIsRoleModalOpen(true);
  const handleCloseRoleModal = () => setIsRoleModalOpen(false);

  const handleUpdateEmail = async (newEmail: string) => {
    if (!userId) return;
    setIsUpdating(true);

    try {
      await userService.updateEmail(userId, newEmail);

      if (currentEmail) avatarStore.rename(currentEmail, newEmail);
      updateProfileField?.("email", newEmail);
      toast.success(t("emailModal.updated"));
      handleCloseEmailModal();
    } catch (err: any) {
      const errorMessage = err.response?.data || t("common.unexpectedError");

      toast.error(`${errorMessage}`);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleUpdateRole = async (newRole: UserRole) => {
    if (!userId) return;
    setIsUpdating(true);

    try {
      await userService.updateRole(userId, newRole);

      updateProfileField?.("role", newRole);
      toast.success(t("roleModal.updated"));
      handleCloseRoleModal();
    } catch (err: any) {
      toast.error(t("roleModal.error"));
    } finally {
      setIsUpdating(false);
    }
  };

  return {
    handleUpdateEmail,
    handleUpdateRole,
    isUpdating,
    isEmailModalOpen,
    isRoleModalOpen,
    handleOpenEmailModal,
    handleCloseEmailModal,
    handleOpenRoleModal,
    handleCloseRoleModal
  };
};