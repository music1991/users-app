import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";
import ConfirmModal from "../components/ConfirmModal";
import { useSessionTimeout } from "../hooks/useSessionTimeout";
import { ToastContainer } from 'react-toastify';
import { useTranslation } from "../i18n/I18nProvider";

function MainLayout() {
  const { 
    showWarning, 
    isRefreshing, 
    handleContinueSession, 
    handleManualLogout 
  } = useSessionTimeout();
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-gray-100">
      <ToastContainer position="top-right" autoClose={3000} /> 
      <Navbar />
      
      <main className="max-w-6xl mx-auto p-4 sm:p-6">
        <Outlet />
      </main>

      <ConfirmModal
        isOpen={showWarning}
        title={t("session.expiringTitle")}
        message={t("session.expiringMessage")}
        confirmText={t("session.continue")}
        cancelText={t("session.logout")}
        onClose={handleManualLogout}
        onConfirm={handleContinueSession}
        isLoading={isRefreshing}
      />
    </div>
  );
}

export default MainLayout;