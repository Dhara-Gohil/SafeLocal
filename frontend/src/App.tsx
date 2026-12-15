import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { AuthProvider } from './app/AuthContext';
import { ThemeProvider, useTheme } from './app/ThemeContext';
import { Navbar } from './components/Navbar';
import { LoginPage } from './features/auth/LoginPage';
import { ProfilePage } from './features/auth/ProfilePage';
import { TravellerHomePage } from './features/traveller/TravellerHomePage';
import { ExplorePage } from './features/traveller/ExplorePage';
import { ExperienceDetailPage } from './features/traveller/ExperienceDetailPage';
import { AiTripPlannerPage } from './features/planner/AiTripPlannerPage';
import { EmergencyContactsPage } from './features/safety/EmergencyContactsPage';
import { SosDemoPage } from './features/safety/SosDemoPage';
import { HostApplicationPage } from './features/host/HostApplicationPage';
import { HostDashboardPage } from './features/host/HostDashboardPage';
import { CreateExperiencePage } from './features/host/CreateExperiencePage';
import { AdminVerificationPage } from './features/admin/AdminVerificationPage';
import { AdminReportsPage } from './features/admin/AdminReportsPage';

const queryClient = new QueryClient();

function ThemedToaster() {
  const { theme } = useTheme();
  return <Toaster richColors position="top-right" theme={theme} />;
}

export function App() {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <ThemedToaster />
          <BrowserRouter>
            <div className="min-h-screen flex flex-col bg-surface text-on-surface">
              <Navbar />
              <main className="flex-1">
                <Routes>
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route path="/" element={<TravellerHomePage />} />
                  <Route path="/explore" element={<ExplorePage />} />
                  <Route path="/experiences/:id" element={<ExperienceDetailPage />} />
                  <Route path="/planner" element={<AiTripPlannerPage />} />
                  <Route path="/contacts" element={<EmergencyContactsPage />} />
                  <Route path="/sos-demo" element={<SosDemoPage />} />
                  <Route path="/host" element={<HostDashboardPage />} />
                  <Route path="/host/apply" element={<HostApplicationPage />} />
                  <Route path="/host/experiences/new" element={<CreateExperiencePage />} />
                  <Route path="/host/experiences/:id/edit" element={<CreateExperiencePage />} />
                  <Route path="/admin/verification" element={<AdminVerificationPage />} />
                  <Route path="/admin/reports" element={<AdminReportsPage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>
            </div>
          </BrowserRouter>
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
