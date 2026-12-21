import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { useAuth } from './context/useAuth'
import { ThemeProvider } from './context/ThemeContext'
import { useTheme } from './context/useTheme'
import AppShell from './components/AppShell'
import AuthPage from './pages/AuthPage'
import HomePage from './pages/HomePage'
import ExplorePage from './pages/ExplorePage'
import ProfilePage from './pages/ProfilePage'
import MessagesPage from './pages/MessagesPage'
import NotificationsPage from './pages/NotificationsPage'
import SettingsPage from './pages/SettingsPage'
import SetupPage from './pages/SetupPage'
import DemoPage from './pages/DemoPage'
import { supabase } from './lib/supabase'

function ProtectedLayout() {
  const { session, loading } = useAuth()
  if (loading) return <div className="loading-screen"><span className="spinner" />Getting things ready…</div>
  if (!session) return <Navigate to="/login" replace />
  return <AppShell />
}

function AuthRoute() {
  const { session, loading } = useAuth()
  if (loading) return <div className="loading-screen"><span className="spinner" />Getting things ready…</div>
  return session ? <Navigate to="/" replace /> : <AuthPage />
}

function AppRoutes() {
  if (!supabase) {
    return (
      <Routes>
        <Route path="/demo" element={<DemoPage />} />
        <Route path="*" element={<SetupPage />} />
      </Routes>
    )
  }
  return (
    <Routes>
      <Route path="/demo" element={<DemoPage />} />
      <Route path="/login" element={<AuthRoute />} />
      <Route element={<ProtectedLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/explore" element={<ExplorePage />} />
        <Route path="/profile/:username?" element={<ProfilePage />} />
        <Route path="/messages" element={<MessagesPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

function ThemedApp() {
  const { theme } = useTheme()
  return (
    <div className={`app-root theme-${theme}`}>
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </div>
  )
}

export default function App() {
  return <ThemeProvider><ThemedApp /></ThemeProvider>
}
