import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import ErrorBoundary from "@/components/ErrorBoundary";
import Index from "./pages/Index";
import CourseDetail from "./pages/CourseDetail";
import Auth from "./pages/Auth";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminCourses from "./pages/admin/Courses";
import Users from "./pages/admin/Users";
import AuditLogs from "./pages/admin/AuditLogs";
import Content from "./pages/admin/Content";
import Analytics from "./pages/admin/Analytics";
import Courses from "./pages/Courses";
import NotFound from "./pages/NotFound";
import InstructorDashboard from "./pages/instructor/Dashboard";
import InstructorCourses from "./pages/instructor/Courses";
import InstructorStudents from "./pages/instructor/Students";
import InstructorQuizzes from "./pages/instructor/Quizzes";
import InstructorAnalytics from "./pages/instructor/Analytics";
import InstructorMessages from "./pages/instructor/Messages";
import MyGrades from "./pages/MyGrades";
import CertificateVerify from "./pages/CertificateVerify";
import ResetPassword from "./pages/ResetPassword";
import GRC from "./pages/GRC";
import GRCDashboard from "./pages/GRCDashboard";
import GRCShared from "./pages/GRCShared";
import VAPT from "./pages/VAPT";
import ComplianceCalendar from "./pages/ComplianceCalendar";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import InstructorApplication from "./pages/InstructorApplication";
import InstructorApplications from "./pages/admin/InstructorApplications";
import BankPayments from "./pages/admin/BankPayments";

const queryClient = new QueryClient();

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AuthProvider>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/courses" element={<Courses />} />
              <Route path="/course/:id" element={<CourseDetail />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/grades" element={<MyGrades />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/courses" element={<AdminCourses />} />
              <Route path="/admin/users" element={<Users />} />
              <Route path="/admin/content" element={<Content />} />
              <Route path="/admin/analytics" element={<Analytics />} />
              <Route path="/admin/audit-logs" element={<AuditLogs />} />
              <Route path="/admin/instructor-applications" element={<InstructorApplications />} />
              <Route path="/admin/bank-payments" element={<BankPayments />} />
              <Route path="/instructor" element={<InstructorDashboard />} />
              <Route path="/instructor/courses" element={<InstructorCourses />} />
              <Route path="/instructor/students" element={<InstructorStudents />} />
              <Route path="/instructor/quizzes" element={<InstructorQuizzes />} />
              <Route path="/instructor/analytics" element={<InstructorAnalytics />} />
              <Route path="/instructor/messages" element={<InstructorMessages />} />
              <Route path="/verify/:certificateNumber" element={<CertificateVerify />} />
              <Route path="/grc" element={<GRC />} />
              <Route path="/grc-dashboard" element={<GRCDashboard />} />
              <Route path="/grc/shared/:token" element={<GRCShared />} />
              <Route path="/vapt" element={<VAPT />} />
              <Route path="/compliance-calendar" element={<ComplianceCalendar />} />
              <Route path="/privacy" element={<PrivacyPolicy />} />
              <Route path="/terms" element={<TermsOfService />} />
              <Route path="/become-instructor" element={<InstructorApplication />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
