import { lazy, Suspense } from "react";
import { useSelector } from "react-redux";
import { Routes, Route, Navigate, Outlet } from "react-router-dom";
import { ROUTES } from "../utils/constants.js";
import ProtectedRoute from "./ProtectedRoute.jsx";
import Spinner from "../components/ui/Spinner.jsx";
import PublicLayout from "../components/layout/PublicLayout.jsx";
import AppLayout from "../components/layout/AppLayout.jsx";
import FocusLayout from "../components/layout/FocusLayout.jsx";
import AuthScreen from "../features/auth/AuthScreen.jsx";
import LoginPage from "../pages/LoginPage.jsx";
import RegisterPage from "../pages/RegisterPage.jsx";

const HomePage = lazy(() => import("../pages/HomePage.jsx"));
const DashboardPage = lazy(() => import("../pages/DashboardPage.jsx"));
const ProfilePage = lazy(() => import("../pages/ProfilePage.jsx"));
const InterviewSetupPage = lazy(
  () => import("../pages/InterviewSetupPage.jsx"),
);
const InterviewSessionPage = lazy(
  () => import("../pages/InterviewSessionPage.jsx"),
);
const InterviewResultPage = lazy(
  () => import("../pages/InterviewResultPage.jsx"),
);
const HistoryPage = lazy(() => import("../pages/HistoryPage.jsx"));
const ATSPage = lazy(() => import("../pages/ATSPage.jsx"));
const BillingPage = lazy(() => import("../pages/BillingPage.jsx"));


// Placeholders — replaced in future phases
const PlaceholderPage = ({ title }) => (
  <div className="flex items-center justify-center min-h-[60vh]">
    <div className="text-center">
      <p
        className="text-2xl font-bold mb-2"
        style={{ color: "var(--color-text-primary)" }}
      >
        {title}
      </p>
      <p className="text-sm" style={{ color: "var(--color-text-muted)" }}>
        Coming soon
      </p>
    </div>
  </div>
);

const PageLoader = () => (
  <div
    className="min-h-screen flex items-center justify-center"
    style={{ backgroundColor: "var(--color-bg)" }}
  >
    <Spinner size="lg" />
  </div>
);

const AppRoutes = () => {
  const { isAuthenticated, isLoading } = useSelector((state) => state.auth);

  if (isLoading) return <PageLoader />;

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* ── Public routes (with Navbar) ── */}
        <Route
          element={isAuthenticated ? <Navigate to={ROUTES.DASHBOARD} replace /> : <Outlet />}
        >
          <Route element={<PublicLayout />}>
            <Route path={ROUTES.HOME} element={<HomePage />} />
          </Route>

          {/* Standalone auth routes */}
          <Route element={<AuthScreen />}>
            <Route path={ROUTES.LOGIN} element={<LoginPage />} />
            <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
          </Route>
        </Route>

        {/* ── Dashboard routes (with Sidebar) ── */}
        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route path={ROUTES.DASHBOARD} element={<DashboardPage />} />
          <Route path={ROUTES.INTERVIEW} element={<InterviewSetupPage />} />
          <Route path={ROUTES.ATS} element={<ATSPage />} />
          <Route path={ROUTES.PROFILE} element={<ProfilePage />} />
          <Route path={ROUTES.HISTORY} element={<HistoryPage />} />
          <Route
            path={ROUTES.INTERVIEW_HISTORY}
            element={<Navigate to={`${ROUTES.HISTORY}?type=interview`} replace />}
          />

          {/* Billing — Phase 6 */}
          <Route
            path={ROUTES.BILLING}
            element={<BillingPage />}
          />
        </Route>

        {/* ── Focus routes (no Sidebar) ── */}
        <Route
          element={
            <ProtectedRoute>
              <FocusLayout />
            </ProtectedRoute>
          }
        >
          {/* Interview */}
          <Route
            path="/dashboard/interview/:id/session"
            element={<InterviewSessionPage />}
          />
          <Route
            path="/dashboard/interview/:id/result"
            element={<InterviewResultPage />}
          />

          {/* Programming — Phase 5 */}
          <Route
            path={ROUTES.PROGRAMMING}
            element={<PlaceholderPage title="Coding Practice — Phase 5" />}
          />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;
