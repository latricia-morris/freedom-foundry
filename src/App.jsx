import { QueryClientProvider } from '@tanstack/react-query';
import { queryClientInstance } from '@/lib/query-client';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ScrollToTop from './components/ScrollToTop';
import { Toaster } from '@/components/ui/toaster';
import { ThemeProvider } from './lib/theme';
import ProtectedRoute from '@/components/ProtectedRoute';
import AdminRoute from '@/components/AdminRoute';
import Layout from '@/components/layout/Layout';
import BrandPortalLayout from '@/components/layout/BrandPortalLayout';

// Auth routes — standalone (no main Layout), outside any auth guard
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import OAuthConsent from './pages/OAuthConsent';

// Public pages
import PortfolioPage from './pages/PortfolioPage';
import CaseStudy from './pages/CaseStudy';
import SharePage from './pages/SharePage';
import Terms from './pages/Terms';
import Privacy from './pages/Privacy';

// Member pages
import Dashboard from './pages/Dashboard';
import Workbooks from './pages/Workbooks';
import WorkbookPage from './pages/WorkbookPage';
import ServiceHub from './pages/ServiceHub';
import ServiceRequest from './pages/ServiceRequest';
import Contact from './pages/Contact';
import Support from './pages/Support';
import Podcast from './pages/Podcast';
import Settings from './pages/Settings';
import Billing from './pages/Billing';
import BrandPortal from './pages/BrandPortal';
import PersonalBrandProfile from './pages/PersonalBrandProfile';
import CorporateBrandProfile from './pages/CorporateBrandProfile';
import BigPicture from './pages/BigPicture';
import BrandGuidelines from './pages/BrandGuidelines';
import BrandAssets from './pages/BrandAssets';
import MediaKit from './pages/MediaKit';
import IgniteOS from './pages/IgniteOS';
import BrandUp from './pages/BrandUp';
import BrandChecklist from './pages/BrandChecklist';
import VisibilityScorecard from './pages/VisibilityScorecard';
import VisibilityFindings from './pages/visibility/VisibilityFindings';
import BrandHealthHome from './pages/brandhealth/BrandHealthHome';
import BrandHealthWebsite from './pages/brandhealth/BrandHealthWebsite';
import BrandHealthMatrix from './pages/brandhealth/BrandHealthMatrix';

// Admin pages
import AdminDashboard from './pages/AdminDashboard';
import AdminUsers from './pages/AdminUsers';
import AdminUserDetail from './pages/AdminUserDetail';
import BrandUpAdmin from './pages/BrandUpAdmin';
import BrandPersonaQuiz from './pages/BrandPersonaQuiz';
import BrandPersonaQuizResults from './pages/BrandPersonaQuizResults';
import AdminQuizLeads from './pages/AdminQuizLeads';
import AdminClientImport from './pages/AdminClientImport';
import AdminPortalContent from './pages/AdminPortalContent';
import AdminSupportReports from './pages/AdminSupportReports';
import AdminContactInbox from './pages/AdminContactInbox';
import AdminPortfolioManager from './pages/AdminPortfolioManager';
import AdminPortfolioEditor from './pages/AdminPortfolioEditor';
import AdminPortfolioImport from './pages/AdminPortfolioImport';
import PortfolioCuratorChat from './pages/admin/portfolio/PortfolioCuratorChat';
import PortfolioPreview from './pages/PortfolioPreview';

// Agency OS
import ClientProposal from './pages/ClientProposal';
import ProposalMicrosite from './pages/ProposalMicrosite';
import AdminProposalStudio from './pages/admin/agency/AdminProposalStudio';
import AdminAgencyDashboard from './pages/admin/agency/AdminAgencyDashboard';
import AdminAgencyPipeline from './pages/admin/agency/AdminAgencyPipeline';
import AdminAgencyTemplates from './pages/admin/agency/AdminAgencyTemplates';
import AdminAgencyProposalBuilder from './pages/admin/agency/AdminAgencyProposalBuilder';
import AdminAgencyProjects from './pages/admin/agency/AdminAgencyProjects';
import AdminAgencyProjectDetail from './pages/admin/agency/AdminAgencyProjectDetail';
import AdminAgencyBuild from './pages/admin/agency/AdminAgencyBuild';
import AdminClientDirectory from './pages/admin/agency/AdminClientDirectory';
import AdminClientDetail from './pages/admin/agency/AdminClientDetail';
import AdminVisibilityReports from './pages/admin/agency/AdminVisibilityReports';
import AdminVisibilityClientDetail from './pages/admin/agency/AdminVisibilityClientDetail';
import AdminVisibilityPresent from './pages/admin/agency/AdminVisibilityPresent';
import AdminBrandHealth from './pages/admin/brandHealth/AdminBrandHealth';
import AdminBrandHealthAuditDetail from './pages/admin/brandHealth/AdminBrandHealthAuditDetail';
import AdminBrandHealthIntake from './pages/admin/brandHealth/AdminBrandHealthIntake';
import AdminChannelProfiles from './pages/admin/brandHealth/AdminChannelProfiles';
import AdminFinancialOverview from './pages/admin/agency/AdminFinancialOverview';
import AdminResourceLibrary from './pages/admin/agency/AdminResourceLibrary';
import AdminAuditLogs from './pages/admin/agency/AdminAuditLogs';
import AdminNavLayout from '@/components/layout/AdminNavLayout';
import ThemePreferencePrompt from '@/components/ThemePreferencePrompt';
import PortalProposals from './pages/PortalProposals';
import BrainHub from './pages/BrainHub';
import ProjectRequest from './pages/ProjectRequest';
import AdminProjectRequests from './pages/AdminProjectRequests';
import BrandReview from './pages/BrandReview';
import AdminBrandReviews from './pages/admin/AdminBrandReviews';
import IgniteWorkspace from './pages/IgniteWorkspace';
import IgniteHome from './pages/ignite/IgniteHome';
import IgniteClientPage from './pages/ignite/IgniteClientPage';
import IgniteProjectPage from './pages/ignite/IgniteProjectPage';
import IgniteTemplatesPage from './pages/ignite/IgniteTemplatesPage';
import IgniteNotificationsPage from './pages/ignite/IgniteNotificationsPage';
import IgniteGuidelinesPage from './pages/ignite/IgniteGuidelinesPage';
import ClientIgniteProject from './pages/ClientIgniteProject';
import ClientWorkspace from './pages/ClientWorkspace';
import ClientUploads from './pages/ClientUploads';
import BrandTeam from './pages/BrandTeam';
import LearnLibrary from './pages/learn/LearnLibrary';
import LearnProgress from './pages/learn/LearnProgress';
import CommandTheRoom from './pages/CommandTheRoom';
import LearnLayout from '@/components/layout/LearnLayout';
import LearnOffering from './pages/learn/LearnOffering';
import LearnLesson from './pages/learn/LearnLesson';
import PresentationView from './pages/learn/PresentationView';
import AdminLearn from './pages/admin/learn/AdminLearn';
import AdminRefunds from './pages/admin/learn/AdminRefunds';
import TestimonialsAdmin from './pages/admin/TestimonialsAdmin';
import TestimonialFormPage from './pages/TestimonialForm';
import AdminLearnEditor from './pages/admin/learn/AdminLearnEditor';
import AdminSeoTool from './pages/admin/seo/AdminSeoTool';
import CrmPipeline from './pages/admin/crm/CrmPipeline';
import CrmTime from './pages/admin/crm/CrmTime';
import CrmExpenses from './pages/admin/crm/CrmExpenses';
import CrmInvoices from './pages/admin/crm/CrmInvoices';
import CrmCalendar from './pages/admin/crm/CrmCalendar';
import CrmReports from './pages/admin/crm/CrmReports';
import CrmMessages from './pages/admin/crm/CrmMessages';

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin, isAuthenticated } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#100e0c]">
        <div className="w-8 h-8 border-4 border-[#3a2119] border-t-[#e4a06e] rounded-full animate-spin"></div>
      </div>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      navigateToLogin();
      return null;
    }
  }

  return (
    <>
      <ThemePreferencePrompt />
      <Routes>
      {/* Auth routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/oauth/consent" element={<OAuthConsent />} />
      {/* Legacy Clerk-era paths */}
      <Route path="/sign-in" element={<Navigate to="/login" replace />} />
      <Route path="/sign-up" element={<Navigate to="/register" replace />} />

      {/* Public pages */}
      <Route path="/" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />} />
      <Route path="/command-the-room" element={<CommandTheRoom />} />
      <Route path="/portfolio" element={<PortfolioPage />} />
      <Route path="/portfolio/:slug" element={<CaseStudy />} />
      <Route path="/p/:token" element={<ClientProposal />} />
      <Route path="/proposal/:token" element={<ProposalMicrosite />} />
      <Route path="/share/:token" element={<SharePage />} />
      <Route path="/member/:brandSlug/:profileType" element={<SharePage />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/brand-persona-quiz" element={<BrandPersonaQuiz />} />
      <Route path="/brand-persona-quiz/results" element={<BrandPersonaQuizResults />} />
      {/* Sends a signed-out visitor to login first, then straight back to the form */}
      <Route path="/testimonials/new" element={<TestimonialFormPage />} />

      {/* Protected member + admin routes */}
      <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
        <Route element={<AdminRoute />}>
          <Route path="/ignite-os" element={<IgniteWorkspace />}>
            <Route index element={<IgniteHome />} />
            <Route path="clients/:clientId" element={<IgniteClientPage />} />
            <Route path="clients/:clientId/projects/:projectId" element={<IgniteProjectPage />} />
            <Route path="templates" element={<IgniteTemplatesPage />} />
            <Route path="notifications" element={<IgniteNotificationsPage />} />
            <Route path="clients/:clientId/guidelines" element={<IgniteGuidelinesPage />} />
          </Route>
        </Route>
        <Route path="/present/:offeringId" element={<PresentationView />} />
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/learn" element={<LearnLibrary />} />
          <Route path="/learn/progress" element={<LearnProgress />} />
          <Route element={<LearnLayout />}>
            <Route path="/learn/:offeringId" element={<LearnOffering />} />
            <Route path="/learn/:offeringId/:lessonId" element={<LearnLesson />} />
          </Route>
          <Route path="/workbooks" element={<Workbooks />} />
          <Route path="/workbooks/:id" element={<WorkbookPage />} />
          <Route path="/services" element={<ServiceHub />} />
          <Route path="/services/:type" element={<ServiceRequest />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/support" element={<Support />} />
          <Route path="/podcast" element={<Podcast />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/billing" element={<Billing />} />
          <Route path="/brand-review" element={<BrandReview />} />
          <Route path="/digital-brand-health" element={<Navigate to="/brand-portal/brand-health" replace />} />
          <Route element={<BrandPortalLayout />}>
            <Route path="/brand-portal" element={<BrandPortal />} />
            <Route path="/brand-portal/big-picture" element={<BigPicture />} />
            <Route path="/brand-portal/personal" element={<PersonalBrandProfile />} />
            <Route path="/brand-portal/corporate" element={<CorporateBrandProfile />} />
            <Route path="/brand-portal/guidelines" element={<BrandGuidelines />} />
            <Route path="/brand-portal/assets" element={<BrandAssets />} />
            <Route path="/brand-portal/media-kit" element={<MediaKit />} />
            <Route path="/brand-portal/workspace" element={<ClientWorkspace />} />
            <Route path="/brand-portal/uploads" element={<ClientUploads />} />
            <Route path="/brand-portal/team" element={<BrandTeam />} />
            <Route path="/brand-portal/brand-health" element={<BrandHealthHome />} />
            <Route path="/brand-portal/brand-health/visibility" element={<VisibilityScorecard />} />
            <Route path="/brand-portal/brand-health/findings" element={<VisibilityFindings />} />
            <Route path="/brand-portal/brand-health/website" element={<BrandHealthWebsite />} />
            <Route path="/brand-portal/brand-health/marketing-matrix" element={<BrandHealthMatrix />} />
            <Route path="/brand-portal/visibility" element={<Navigate to="/brand-portal/brand-health/visibility" replace />} />
            <Route path="/brand-portal/ignite" element={<IgniteOS />} />
            <Route path="/brand-portal/ignite/:projectId" element={<ClientIgniteProject />} />
            <Route path="/brand-portal/brand-up" element={<BrandUp />} />
            <Route path="/brand-portal/checklist" element={<BrandChecklist />} />
            <Route path="/brand-portal/request-services" element={<Navigate to="/brand-portal/project-requests" replace />} />
            <Route path="/brand-portal/project-requests" element={<ProjectRequest />} />
            <Route path="/brand-portal/proposals" element={<PortalProposals />} />
            <Route path="/brand-portal/brain-hub" element={<BrainHub />} />
          </Route>
          <Route element={<AdminRoute />}>
            <Route element={<AdminNavLayout />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/learn" element={<AdminLearn />} />
            <Route path="/admin/learn/refunds" element={<AdminRefunds />} />
            <Route path="/admin/testimonials" element={<TestimonialsAdmin />} />
            <Route path="/admin/seo-tool" element={<AdminSeoTool />} />
            <Route path="/admin/learn/:id" element={<AdminLearnEditor />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/users/:id" element={<AdminUserDetail />} />
            <Route path="/admin/brand-up" element={<BrandUpAdmin />} />
            <Route path="/admin/quiz-leads" element={<AdminQuizLeads />} />
            <Route path="/admin/client-import" element={<AdminClientImport />} />
            <Route path="/admin/portal-content" element={<AdminPortalContent />} />
            <Route path="/admin/support-reports" element={<AdminSupportReports />} />
            <Route path="/admin/project-requests" element={<AdminProjectRequests />} />
            <Route path="/admin/contact-inbox" element={<AdminContactInbox />} />
            <Route path="/admin/portfolio" element={<AdminPortfolioManager />} />
            <Route path="/admin/portfolio/import" element={<AdminPortfolioImport />} />
            <Route path="/admin/portfolio/curator" element={<PortfolioCuratorChat />} />
            <Route path="/admin/portfolio/:id" element={<AdminPortfolioEditor />} />
            <Route path="/admin/portfolio/:id/preview" element={<PortfolioPreview />} />
            <Route path="/admin/agency" element={<AdminAgencyDashboard />} />
            <Route path="/admin/agency/clients" element={<AdminClientDirectory />} />
            <Route path="/admin/agency/clients/:id" element={<AdminClientDetail />} />
            <Route path="/admin/agency/visibility" element={<AdminVisibilityReports />} />
            <Route path="/admin/agency/visibility/:clientId" element={<AdminVisibilityClientDetail />} />
            <Route path="/admin/agency/visibility/:clientId/findings" element={<VisibilityFindings />} />
            <Route path="/admin/brand-health" element={<AdminBrandHealth />} />
            <Route path="/admin/brand-health/intake" element={<AdminBrandHealthIntake />} />
            <Route path="/admin/brand-health/:auditId" element={<AdminBrandHealthAuditDetail />} />
            <Route path="/admin/channel-profiles" element={<AdminChannelProfiles />} />
            <Route path="/admin/brand-reviews" element={<AdminBrandReviews />} />
            <Route path="/admin/agency/proposals" element={<AdminAgencyPipeline />} />
            <Route path="/admin/agency/templates" element={<AdminAgencyTemplates />} />
            <Route path="/admin/agency/proposals/new" element={<AdminAgencyProposalBuilder />} />
            <Route path="/admin/agency/proposals/import" element={<AdminProposalStudio />} />
            <Route path="/admin/agency/proposals/:id" element={<AdminAgencyProposalBuilder />} />
            <Route path="/admin/agency/projects" element={<AdminAgencyProjects />} />
            <Route path="/admin/agency/projects/:id" element={<AdminAgencyProjectDetail />} />
            <Route path="/admin/agency/agency-build" element={<AdminAgencyBuild />} />
            <Route path="/admin/crm/pipeline" element={<CrmPipeline />} />
            <Route path="/admin/crm/time" element={<CrmTime />} />
            <Route path="/admin/crm/expenses" element={<CrmExpenses />} />
            <Route path="/admin/crm/invoices" element={<CrmInvoices />} />
            <Route path="/admin/crm/calendar" element={<CrmCalendar />} />
            <Route path="/admin/crm/reports" element={<CrmReports />} />
            <Route path="/admin/crm/messages" element={<CrmMessages />} />
            <Route path="/financial-overview" element={<AdminFinancialOverview />} />
            <Route path="/resource-library" element={<AdminResourceLibrary />} />
            <Route path="/audit-logs" element={<AdminAuditLogs />} />
            </Route>
            <Route path="/admin/agency/visibility/:clientId/present" element={<AdminVisibilityPresent />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<PageNotFound />} />
    </Routes>
    </>
  );
};

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <ThemeProvider>
          <Router>
            <ScrollToTop />
            <AuthenticatedApp />
          </Router>
          <Toaster />
        </ThemeProvider>
      </QueryClientProvider>
    </AuthProvider>
  );
}

export default App;