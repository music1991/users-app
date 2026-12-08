
import { Loader2 } from "lucide-react";
import ConfirmModal from "../components/ConfirmModal";
import UsersTable from "../components/UsersTable";
import { useUsers } from "../hooks/useUsers";
import { useErrorText, useTranslation } from "../i18n/I18nProvider";

function Users() {
  const {
    users,
    loading,
    error,
    isDeleteModalOpen,
    userToDelete,
    isDeleting,
    handleDeleteUser,
    handleCloseDeleteModal,
    handleConfirmDeleteUser,
  } = useUsers();
  const errorText = useErrorText();
  const { t } = useTranslation();

  return (
    <>
      <div className="bg-white rounded-2xl shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">
          {t("users.title")}
        </h2>
        {loading && (
          <div className="flex flex-col items-center justify-center py-12 space-y-4">
            <div className="relative">
              <Loader2 className="w-10 h-10 text-blue-100 animate-none" />
              <Loader2 className="w-10 h-10 text-blue-600 animate-spin absolute top-0 left-0" />
            </div>
            <p className="text-sm font-medium text-gray-500 animate-pulse">
              {t("users.loading")}
            </p>
          </div>
        )}

        {error && (
          <p className="text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
            {errorText(error)}
          </p>
        )}

        {!loading && !error && <UsersTable users={users} onDelete={handleDeleteUser} />}
      </div>
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        title={t("users.deleteTitle")}
        message={
          userToDelete
            ? t("common.confirmDeleteNamed", { name: userToDelete.email })
            : t("users.deleteConfirm")
        }
        confirmText={t("common.delete")}
        onClose={handleCloseDeleteModal}
        onConfirm={handleConfirmDeleteUser}
        isLoading={isDeleting}
      />
    </>

  );
}

export default Users;