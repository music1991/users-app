import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { UserRole } from "../types/user";
import { LogOut } from "lucide-react";
import { useState } from "react";
import ConfirmModal from "./ConfirmModal";
import { toast } from "react-toastify";
import UserAvatar from "../features/avatar/components/UserAvatar";
import { useRoleLabel, useTranslation } from "../i18n/I18nProvider";
import LanguageSelector from "../i18n/LanguageSelector";

function Navbar() {
  const { user, logout } = useAuth();
  const { t } = useTranslation();
  const roleLabel = useRoleLabel();

  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleConfirmLogout = async () => {
    try {
      setIsLoggingOut(true);
      await logout();
    } catch (error) {
      toast.error(t("nav.logoutError"));
      console.error(error);
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <nav className="bg-white shadow-md border-b">
      <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          {user && <UserAvatar email={user.email} size="md" />}
          <div className="min-w-0">
            <h1 className="text-xl font-bold text-gray-800">{t("nav.appName")}</h1>
            <p className="text-sm text-gray-500 truncate">
              {user?.email} - {user ? roleLabel(user.role) : ""}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <LanguageSelector />
        
               {user?.role === UserRole.Admin && (
                <>
          <Link
            to="/profile"
            className="px-4 py-2 rounded-xl text-black hover:bg-gray-200 transition"
          >
            {t("nav.profile")}
          </Link>

   
            <Link
              to="/users"
              className="px-4 py-2 rounded-xl text-black hover:bg-gray-200 transition"
            >
              {t("nav.users")}
            </Link>
            </>
          )}

          <button
            onClick={() => setIsLogoutModalOpen(true)}
            title={t("nav.logout")}
            aria-label={t("nav.logout")}
            className="p-2.5 rounded-xl bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition-all duration-200 shadow-sm flex items-center justify-center"
          >
            <LogOut size={20} strokeWidth={2.5} />
          </button>
        </div>
      </div>

      <ConfirmModal
        isOpen={isLogoutModalOpen}
        title={t("nav.logout")}
        message={t("nav.logoutConfirm")}
        confirmText={t("common.accept")}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={handleConfirmLogout}
        isLoading={isLoggingOut}
      />
    </nav>
  );
}

export default Navbar;