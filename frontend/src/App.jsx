import { Provider } from "react-redux";
import { store } from "@/store";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";

import { AuthProvider } from "@/context/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";

import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";

/* ================= PUBLIC ================= */
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import NotFound from "@/pages/NotFound";

/* ================= ADMIN ================= */
import AdminLayout from "@/components/AdminLayout";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminDoctors from "@/pages/admin/AdminDoctors";
import AdminPatients from "@/pages/admin/AdminPatients";
import AdminUsers from "@/pages/admin/AdminUsers";
import AdminSpecialties from "@/pages/admin/AdminSpecialties";
import AdminAppointments from "@/pages/admin/AdminAppointments";
import AdminSettings from "@/pages/admin/AdminSettings";

/* ================= PATIENT  ================= */
import PatientLayout from "@/components/PatientLayout";
import PatientDashboard from "@/pages/PatientDashboard";
import DoctorsList from "@/pages/DoctorsList";
import DoctorProfilePage from "@/pages/DoctorProfile"; 
import BookAppointment from "@/pages/BookAppointment";
import MyAppointments from "@/pages/MyAppointments";
import EditProfile from "@/pages/EditProfile";

/* ================= DOCTOR ================= */
import DoctorLayout from "@/layouts/DoctorLayout";
import DoctorDashboard from "@/pages/doctor/Dashboard";
import DoctorProfile from "@/pages/doctor/Profile";
import DoctorAvailability from "@/pages/doctor/Availability";
import DoctorAppointments from "@/pages/doctor/Appointments";

const queryClient = new QueryClient();

const App = () => {
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <Routes>
                {/* Public Routes */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* Patient area (unauthenticated users are redirected to /login by ProtectedRoute) */}
                <Route
                  path="/"
                  element={
                    <ProtectedRoute allowedRoles={["patient"]}>
                      <PatientLayout>
                        <Outlet />
                      </PatientLayout>
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<PatientDashboard />} />
                  <Route path="doctors" element={<DoctorsList />} />
                  <Route path="doctors/:id" element={<DoctorProfilePage />} />
                  <Route path="doctors/:id/book" element={<BookAppointment />} />
                  <Route path="appointments" element={<MyAppointments />} />
                  <Route path="profile" element={<EditProfile />} />
                </Route>

                {/* doctor */}
                <Route
                  path="/doctor"
                  element={
                    <ProtectedRoute allowedRoles={["doctor"]}>
                      <DoctorLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route path="dashboard" element={<DoctorDashboard />} />
                  <Route path="profile" element={<DoctorProfile />} />
                  <Route path="availability" element={<DoctorAvailability />} />
                  <Route path="appointments" element={<DoctorAppointments />} />
                </Route>

                {/* admin */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute allowedRoles={["admin"]}>
                      <AdminLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<AdminDashboard />} />
                  <Route path="doctors" element={<AdminDoctors />} />
                  <Route path="patients" element={<AdminPatients />} />
                  <Route path="users" element={<AdminUsers />} />
                  <Route path="specialties" element={<AdminSpecialties />} />
                  <Route path="appointments" element={<AdminAppointments />} />
                  <Route path="settings" element={<AdminSettings />} />
                </Route>

                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </TooltipProvider>
        </AuthProvider>
      </QueryClientProvider>
    </Provider>
  );
};

export default App;