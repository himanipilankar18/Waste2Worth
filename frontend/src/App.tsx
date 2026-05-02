import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";

// Pages
import Home from "./pages/Home";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import DonorDashboard from "./pages/donor/DonorDashboard";
import NGODashboard from "./pages/ngo/NGODashboard";
import NGOProfile from "./pages/ngo/NGOProfile";
import ClaimedDonations from "./pages/ngo/ClaimedDonations";
import NotFound from "./pages/NotFound";
import DonationDetails from "./pages/Donations/DonationDetails";

// Admin Pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import NGORequests from "./pages/admin/NGORequests";
import AdminDonations from "./pages/admin/Donations";
import ClaimsFeedback from "./pages/admin/ClaimsFeedback";
import Reports from "./pages/admin/Reports";
import Analytics from "./pages/admin/Analytics";
import ImpactReports from "./pages/admin/ImpactReports";

// Protect NGO routes
const NGOProtectedRoute = ({ children }: { children: JSX.Element }) => {
  const { user } = useAuth();
  const token = localStorage.getItem("token");
  
  if (!token || !user || user.role !== "ngo") {
    return <Navigate to="/login" replace />;
  }
  return children;
};

// Protect Donor routes
const DonorProtectedRoute = ({ children }: { children: JSX.Element }) => {
  const { user } = useAuth();
  const token = localStorage.getItem("token");
  
  if (!token || !user || user.role !== "donor") {
    return <Navigate to="/login" replace />;
  }
  return children;
};

// Protect Admin routes
const AdminProtectedRoute = ({ children }: { children: JSX.Element }) => {
  const { user } = useAuth();
  const token = localStorage.getItem("token");
  
  if (!token || !user || user.role !== "admin") {
    return <Navigate to="/login" replace />;
  }
  return children;
};

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider defaultTheme="light" storageKey="waste2worth-theme">
      <TooltipProvider>
        <AuthProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <div className="min-h-screen flex flex-col bg-background text-foreground">
              <Navbar />
              <main className="flex-1">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/donations/:id" element={<DonationDetails />} />
                  <Route
                    path="/donor-dashboard"
                    element={
                      <DonorProtectedRoute>
                        <DonorDashboard />
                      </DonorProtectedRoute>
                    }
                  />

                  {/* NGO Routes */}
                  <Route
                    path="/ngo-dashboard"
                    element={
                      <NGOProtectedRoute>
                        <NGODashboard />
                      </NGOProtectedRoute>
                    }
                  />
                  <Route
                    path="/ngo/profile"
                    element={
                      <NGOProtectedRoute>
                        <NGOProfile />
                      </NGOProtectedRoute>
                    }
                  />
                  <Route
                    path="/ngo/claimed"
                    element={
                      <NGOProtectedRoute>
                        <ClaimedDonations />
                      </NGOProtectedRoute>
                    }
                  />

                  {/* Admin Routes */}
                  <Route
                    path="/admin"
                    element={
                      <AdminProtectedRoute>
                        <AdminDashboard />
                      </AdminProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/ngos"
                    element={
                      <AdminProtectedRoute>
                        <NGORequests />
                      </AdminProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/donations"
                    element={
                      <AdminProtectedRoute>
                        <AdminDonations />
                      </AdminProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/claims"
                    element={
                      <AdminProtectedRoute>
                        <ClaimsFeedback />
                      </AdminProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/reports"
                    element={
                      <AdminProtectedRoute>
                        <Reports />
                      </AdminProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/analytics"
                    element={
                      <AdminProtectedRoute>
                        <Analytics />
                      </AdminProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/impact"
                    element={
                      <AdminProtectedRoute>
                        <ImpactReports />
                      </AdminProtectedRoute>
                    }
                  />

                  {/* Catch-all */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </main>
              <Footer />
            </div>
          </BrowserRouter>
        </AuthProvider>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
