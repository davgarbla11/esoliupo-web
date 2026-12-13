import { Route, Routes } from 'react-router-dom'
import ForcePasswordChangeGate from './components/ForcePasswordChangeGate'
import LegalGate from './components/LegalGate'
import MaintenanceGate from './components/MaintenanceGate'
import ProtectedRoute from './components/ProtectedRoute'
import RouteMeta from './components/RouteMeta'
import { AuthProvider } from './context/AuthContext'
import { MaintenanceProvider } from './context/MaintenanceContext'
import DashboardLayout from './layouts/DashboardLayout'
import PublicLayout from './layouts/PublicLayout'
import Activities from './pages/Activities'
import Contact from './pages/Contact'
import ContactMessages from './pages/dashboard/ContactMessages'
import DashboardHome from './pages/dashboard/DashboardHome'
import EventRegistrations from './pages/dashboard/EventRegistrations'
import EventEditor from './pages/dashboard/EventEditor'
import EventsManagement from './pages/dashboard/EventsManagement'
import FormacionesManagement from './pages/dashboard/FormacionesManagement'
import MembershipRequests from './pages/dashboard/MembershipRequests'
import MyProfile from './pages/dashboard/MyProfile'
import SuperadminPanel from './pages/dashboard/SuperadminPanel'
import UsersManagement from './pages/dashboard/UsersManagement'
import EventRegistration from './pages/EventRegistration'
import ForgotPassword from './pages/ForgotPassword'
import Home from './pages/Home'
import JoinRequest from './pages/JoinRequest'
import Login from './pages/Login'
import Cookies from './pages/legal/Cookies'
import LegalNotice from './pages/legal/LegalNotice'
import Privacy from './pages/legal/Privacy'
import Terms from './pages/legal/Terms'
import NotFound from './pages/NotFound'
import ResetPassword from './pages/ResetPassword'
import WhoWeAre from './pages/WhoWeAre'

function App() {
  return (
    <AuthProvider>
      <RouteMeta />
      <MaintenanceProvider>
        <ForcePasswordChangeGate>
          <Routes>
            <Route path="login" element={<Login />} />
            <Route path="olvide-contrasena" element={<ForgotPassword />} />
            <Route path="restablecer-contrasena" element={<ResetPassword />} />

            <Route
              path="dashboard"
              element={
                <ProtectedRoute>
                  <LegalGate>
                    <DashboardLayout />
                  </LegalGate>
                </ProtectedRoute>
              }
            >
              <Route index element={<DashboardHome />} />
              <Route path="eventos" element={<EventsManagement />} />
              <Route
                path="eventos/nuevo"
                element={
                  <ProtectedRoute minRole="JUNTA_DIRECTIVA">
                    <EventEditor />
                  </ProtectedRoute>
                }
              />
              <Route
                path="eventos/:id"
                element={
                  <ProtectedRoute minRole="JUNTA_DIRECTIVA">
                    <EventEditor />
                  </ProtectedRoute>
                }
              />
              <Route
                path="eventos/:id/inscritos"
                element={
                  <ProtectedRoute minRole="JUNTA_DIRECTIVA">
                    <EventRegistrations />
                  </ProtectedRoute>
                }
              />
              <Route path="formaciones" element={<FormacionesManagement />} />
              <Route path="perfil" element={<MyProfile />} />
              <Route
                path="socios"
                element={
                  <ProtectedRoute minRole="JUNTA_DIRECTIVA">
                    <MembershipRequests />
                  </ProtectedRoute>
                }
              />
              <Route
                path="mensajes"
                element={
                  <ProtectedRoute minRole="JUNTA_DIRECTIVA">
                    <ContactMessages />
                  </ProtectedRoute>
                }
              />
              <Route
                path="usuarios"
                element={
                  <ProtectedRoute minRole="ADMINISTRADOR">
                    <UsersManagement />
                  </ProtectedRoute>
                }
              />
              <Route
                path="superadmin"
                element={
                  <ProtectedRoute minRole="ADMINISTRADOR">
                    <SuperadminPanel />
                  </ProtectedRoute>
                }
              />
            </Route>

            <Route element={<PublicLayout />}>
              <Route path="aviso-legal" element={<LegalNotice />} />
              <Route path="privacidad" element={<Privacy />} />
              <Route path="cookies" element={<Cookies />} />
              <Route path="terminos" element={<Terms />} />
              <Route path="estatutos" element={<Estatutos />} />
            </Route>

            <Route
              element={
                <MaintenanceGate>
                  <PublicLayout />
                </MaintenanceGate>
              }
            >
              <Route index element={<Home />} />
              <Route path="quienes-somos" element={<WhoWeAre />} />
              <Route path="actividades" element={<Activities />} />
              <Route path="actividades/:id/inscripcion" element={<EventRegistration />} />
              <Route path="contacto" element={<Contact />} />
              <Route path="unete" element={<JoinRequest />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </ForcePasswordChangeGate>
      </MaintenanceProvider>
    </AuthProvider>
  )
}

export default App
