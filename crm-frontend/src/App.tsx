import { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/layouts/ProtectedRoute';
import AppLayout from './components/layouts/AppLayout';
import { useAuthStore } from './store/authStore';

// Public/Auth Pages (Eager load)
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import Landing from './pages/shared/Landing';
import ClinicDetails from './pages/shared/ClinicDetails';
import EducationDetails from './pages/shared/EducationDetails';

// Lazy loaded Admin Pages
const AdminDashboard = lazy(() => import('./pages/admin/Dashboard'));

// Lazy loaded Clinic Pages
const ClinicDashboard = lazy(() => import('./pages/clinic/Dashboard'));
const Patients = lazy(() => import('./pages/clinic/Patients'));
const Appointments = lazy(() => import('./pages/clinic/Appointments'));
const Prescriptions = lazy(() => import('./pages/clinic/Prescriptions'));
const Analytics = lazy(() => import('./pages/clinic/Analytics'));
const MedicalRecords = lazy(() => import('./pages/clinic/MedicalRecords'));

// Lazy loaded Education Pages
const EduDashboard = lazy(() => import('./pages/education/Dashboard'));
const Students = lazy(() => import('./pages/education/Students'));
const Attendance = lazy(() => import('./pages/education/Attendance'));
const Courses = lazy(() => import('./pages/education/Courses'));
const EduAnalytics = lazy(() => import('./pages/education/Analytics'));
const Grades = lazy(() => import('./pages/education/Grades'));
const Timetable = lazy(() => import('./pages/education/Timetable'));

// Lazy loaded Shared Pages
const Wallet = lazy(() => import('./pages/shared/Wallet'));
const Chat = lazy(() => import('./pages/shared/Chat'));
const Settings = lazy(() => import('./pages/shared/Settings'));

// Loading Fallback
const PageLoader = () => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#080810' }}>
    <div style={{ width: 40, height: 40, border: '3px solid rgba(190,18,60,0.3)', borderTopColor: '#be123c', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
    <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
  </div>
);

// user_type ga qarab dashboard route'ni aniqlash
function getDashboardPath(userType?: string | null): string {
  if (!userType) return '/clinic/dashboard';
  if (userType === 'super_admin' || userType === 'admin') return '/admin/dashboard';
  if (['doctor', 'doctor_assistant', 'patient'].includes(userType)) return '/clinic/dashboard';
  if (['teacher', 'student', 'edu_admin'].includes(userType)) return '/education/dashboard';
  return '/clinic/dashboard';
}

export default function App() {
  const { user, isAuthenticated } = useAuthStore();
  const userType = user?.user_type;

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/clinic-details" element={<ClinicDetails />} />
        <Route path="/education-details" element={<EducationDetails />} />

        {/* Auth routes — autentifikatsiya bo'lgan foydalanuvchilarni dashboard'ga yo'naltirish */}
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to={getDashboardPath(userType)} replace /> : <Login />}
        />
        <Route
          path="/signup"
          element={isAuthenticated ? <Navigate to={getDashboardPath(userType)} replace /> : <Signup />}
        />

        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>

            {/* /dashboard → user_type ga qarab yo'naltirish */}
            <Route
              path="/dashboard"
              element={<Navigate to={getDashboardPath(userType)} replace />}
            />

            {/* Admin Module */}
            <Route path="/admin">
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route index element={<Navigate to="dashboard" replace />} />
            </Route>

            {/* Clinic Module */}
            <Route path="/clinic">
              <Route path="dashboard" element={<ClinicDashboard />} />
              <Route path="appointments" element={<Appointments />} />
              <Route path="prescriptions" element={<Prescriptions />} />
              <Route path="patients" element={<Patients />} />
              <Route path="analytics" element={<Analytics />} />
              <Route path="medical-records" element={<MedicalRecords />} />
              <Route index element={<Navigate to="dashboard" replace />} />
            </Route>

            {/* Education Module */}
            <Route path="/education">
              <Route path="dashboard" element={<EduDashboard />} />
              <Route path="attendance" element={<Attendance />} />
              <Route path="courses" element={<Courses />} />
              <Route path="grades" element={<Grades />} />
              <Route path="students" element={<Students />} />
              <Route path="analytics" element={<EduAnalytics />} />
              <Route path="timetable" element={<Timetable />} />
              <Route index element={<Navigate to="dashboard" replace />} />
            </Route>

            {/* Shared Routes */}
            <Route path="/shared">
              <Route path="wallet" element={<Wallet />} />
              <Route path="chat" element={<Chat />} />
              <Route path="settings" element={<Settings />} />
            </Route>

          </Route>
        </Route>

        {/* Fallback: autentifikatsiya bo'lmagan → login, bo'lgan → dashboard */}
        <Route
          path="*"
          element={isAuthenticated ? <Navigate to={getDashboardPath(userType)} replace /> : <Navigate to="/login" replace />}
        />
      </Routes>
    </Suspense>
  );
}
