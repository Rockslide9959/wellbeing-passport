import { BrowserRouter, Route, Routes } from 'react-router-dom'
import './App.css'
import { AppLayout } from './components/nav/AppLayout'
import { AuthProvider } from './features/auth/AuthProvider'
import { ForgotPasswordPage } from './features/auth/ForgotPasswordPage'
import { LoginPage } from './features/auth/LoginPage'
import { ProfilePage } from './features/auth/ProfilePage'
import { RegisterPage } from './features/auth/RegisterPage'
import { RequireAdmin, RequireAuth } from './features/auth/RequireAuth'
import { ActivitiesListPage } from './pages/admin/ActivitiesListPage'
import { CreateActivityPage } from './pages/admin/CreateActivityPage'
import { EditActivityPage } from './pages/admin/EditActivityPage'
import { ActivityDetailsPage } from './pages/ActivityDetailsPage'
import { AdminDashboardPage } from './pages/AdminDashboardPage'
import { EmployeeDetailPage } from './pages/admin/EmployeeDetailPage'
import { EmployeesListPage } from './pages/admin/EmployeesListPage'
import { NotificationsPage } from './pages/admin/NotificationsPage'
import { AvailableActivitiesPage } from './pages/AvailableActivitiesPage'
import { CompletionHistoryPage } from './pages/CompletionHistoryPage'
import { CurrentPassportPage } from './pages/CurrentPassportPage'
import { DashboardPage } from './pages/DashboardPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { PassportDetailsPage } from './pages/PassportDetailsPage'
import { PreviousPassportsPage } from './pages/PreviousPassportsPage'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          <Route element={<RequireAuth />}>
            <Route element={<AppLayout />}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/activities" element={<AvailableActivitiesPage />} />
              <Route path="/activities/:eventId" element={<ActivityDetailsPage />} />
              <Route path="/passport" element={<CurrentPassportPage />} />
              <Route path="/passports" element={<PreviousPassportsPage />} />
              <Route path="/passports/:passportId" element={<PassportDetailsPage />} />
              <Route path="/history" element={<CompletionHistoryPage />} />

              <Route element={<RequireAdmin />}>
                <Route path="/admin" element={<AdminDashboardPage />} />
                <Route path="/admin/notifications" element={<NotificationsPage />} />
                <Route path="/admin/activities" element={<ActivitiesListPage />} />
                <Route path="/admin/activities/new" element={<CreateActivityPage />} />
                <Route path="/admin/activities/:eventId" element={<EditActivityPage />} />
                <Route path="/admin/employees" element={<EmployeesListPage />} />
                <Route path="/admin/employees/:uid" element={<EmployeeDetailPage />} />
              </Route>
            </Route>
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
