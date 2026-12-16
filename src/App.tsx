import { lazy, Suspense } from 'react'
import { useTranslation } from 'react-i18next'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './routes/ProtectedRoute'
import DashboardLayout from './components/layout/DashboardLayout'

import Login from './pages/Login'
const Overview = lazy(() => import('./pages/Overview'))
import CrowdEntries from './pages/CrowdEntries'

export default function App() {
  const { t } = useTranslation()
  return (
    <AuthProvider>
      <Routes>
        <Route
          path="/"
          element={<Navigate to="/overview" replace />}
        />

        <Route path="/login" element={<Login />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>

            <Route
              path="/overview"
              element={<Suspense fallback={<p>{t('loading')}</p>}><Overview /></Suspense>}
            />

            <Route
              path="/crowd-entries"
              element={<CrowdEntries />}
            />

          </Route>
        </Route>

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </AuthProvider>
  )
}