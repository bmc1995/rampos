import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import './App.css'
import { AuthProvider } from './auth/AuthProvider'
import { ProtectedRoute } from './components/ProtectedRoute'
import { Layout } from './components/Layout'
import { Login } from './pages/Login'
import { Callback } from './pages/Callback'
import { Dashboard } from './pages/Dashboard'
import { ArrivalBoard } from './pages/ArrivalBoard'
import { TaskDispatch } from './pages/TaskDispatch'
import { Fueling } from './pages/Fueling'
import { Ramp } from './pages/Ramp'
import { Safety } from './pages/Safety'
import { Analytics } from './pages/Analytics'
import { AdminDashboard } from './pages/AdminDashboard'
import { Unauthorized } from './pages/Unauthorized'
import { NotFound } from './pages/NotFound'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<Login />} />
          <Route path="/callback" element={<Callback />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* Authenticated app shell */}
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />

              {/* Live arrival board — requires the arrivals:view permission */}
              <Route
                element={<ProtectedRoute permissions={['arrivals:view']} />}
              >
                <Route path="/arrivals" element={<ArrivalBoard />} />
              </Route>

              {/* Service request & task dispatch — requires dispatch:view */}
              <Route
                element={<ProtectedRoute permissions={['dispatch:view']} />}
              >
                <Route path="/dispatch" element={<TaskDispatch />} />
              </Route>

              {/* Fueling workflow & QC — requires the fueling:view permission */}
              <Route
                element={<ProtectedRoute permissions={['fueling:view']} />}
              >
                <Route path="/fueling" element={<Fueling />} />
              </Route>

              {/* Aircraft movement & ramp management — requires ramp:view */}
              <Route element={<ProtectedRoute permissions={['ramp:view']} />}>
                <Route path="/ramp" element={<Ramp />} />
              </Route>

              {/* Damage reporting & safety — requires safety:view */}
              <Route element={<ProtectedRoute permissions={['safety:view']} />}>
                <Route path="/safety" element={<Safety />} />
              </Route>

              {/* Requires the analytics:view permission */}
              <Route
                element={<ProtectedRoute permissions={['analytics:view']} />}
              >
                <Route path="/analytics" element={<Analytics />} />
              </Route>

              {/* Admin-only area */}
              <Route element={<ProtectedRoute roles={['admin']} />}>
                <Route path="/admin" element={<AdminDashboard />} />
              </Route>
            </Route>
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
