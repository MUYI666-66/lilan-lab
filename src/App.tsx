import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/authStore';
import { AppLayout } from '@/components/layout/AppLayout';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { OverviewPage } from '@/features/overview/pages/OverviewPage';
import { PlaceholderPage } from '@/components/layout/PlaceholderPage';
import { SchedulePage } from '@/features/monitor/pages/SchedulePage';
import { AssetsPage } from '@/features/monitor/pages/AssetsPage';
import { TasksPage } from '@/features/monitor/pages/TasksPage';
import { AuditPage } from '@/features/monitor/pages/AuditPage';
import { PreEvalPlacementsPage } from '@/features/pre-eval/pages/PreEvalPlacementsPage';
import { BudgetSimulatorPage } from '@/features/pre-eval/pages/BudgetSimulatorPage';
import { ValueModelPage } from '@/features/pre-eval/pages/ValueModelPage';
import { ABWizardPage } from '@/features/pre-eval/pages/ABWizardPage';
import { AttributionPage } from '@/features/post-eval/pages/AttributionPage';
import { CompetitorsPage } from '@/features/post-eval/pages/CompetitorsPage';
import { ExposurePage } from '@/features/post-eval/pages/ExposurePage';
import { ExportCenterPage } from '@/features/post-eval/pages/ExportCenterPage';
import { ProvidersPage } from '@/features/integrations/pages/ProvidersPage';
import { KeysPage } from '@/features/integrations/pages/KeysPage';
import { SyncJobsPage } from '@/features/integrations/pages/SyncJobsPage';
import { MappingsPage } from '@/features/integrations/pages/MappingsPage';
import { SecurityPage } from '@/features/integrations/pages/SecurityPage';
import { ReportsPage } from '@/features/reports/pages/ReportsPage';
import { ReportEditorPage } from '@/features/reports/pages/ReportEditorPage';
import { DashboardLibraryPage } from '@/features/reports/pages/DashboardLibraryPage';
import { AnalysisPipelinePage } from '@/features/reports/pages/AnalysisPipelinePage';
import { KpiPage } from '@/features/impact/pages/KpiPage';
import { CausalPage } from '@/features/impact/pages/CausalPage';
import { BrandLiftPage } from '@/features/impact/pages/BrandLiftPage';
import { AnomaliesPage } from '@/features/impact/pages/AnomaliesPage';
import { ChannelsPage } from '@/features/opinion/pages/ChannelsPage';
import { SentimentPage } from '@/features/opinion/pages/SentimentPage';
import { TopicsPage } from '@/features/opinion/pages/TopicsPage';
import { SpreadPage } from '@/features/opinion/pages/SpreadPage';
import { CrisisPage } from '@/features/opinion/pages/CrisisPage';
import { FlowPage } from '@/features/data-topology/pages/FlowPage';
import { IngestionPage } from '@/features/data-topology/pages/IngestionPage';
import { ModelsPage } from '@/features/data-topology/pages/ModelsPage';
import { AccessAuditPage } from '@/features/data-topology/pages/AccessAuditPage';
import { RetentionPage } from '@/features/compliance/pages/RetentionPage';
import { ConsentsPage } from '@/features/compliance/pages/ConsentsPage';
import { RightsRequestsPage } from '@/features/compliance/pages/RightsRequestsPage';
import { AutomationDisclosuresPage } from '@/features/compliance/pages/AutomationDisclosuresPage';
import { ComplianceAuditPage } from '@/features/compliance/pages/ComplianceAuditPage';
import { SlaPage } from '@/features/ops/pages/SlaPage';
import { AlertsPage } from '@/features/ops/pages/AlertsPage';
import { FrontendLogsPage } from '@/features/ops/pages/FrontendLogsPage';
import { BackupRestorePage } from '@/features/ops/pages/BackupRestorePage';
import { StatusPage } from '@/features/ops/pages/StatusPage';
import { DashboardPage as BrandDashboardPage } from '@/features/brand-monitor/pages/DashboardPage';
import { ViolationsPage as BrandViolationsPage } from '@/features/brand-monitor/pages/ViolationsPage';
import { AlertsPage as BrandAlertsPage } from '@/features/brand-monitor/pages/AlertsPage';
import { RectificationsPage as BrandRectificationsPage } from '@/features/brand-monitor/pages/RectificationsPage';
import { BrandsPage as BrandAssetsPage } from '@/features/brand-monitor/pages/BrandsPage';
import { MonitorTasksPage as BrandTasksPage } from '@/features/brand-monitor/pages/MonitorTasksPage';
import { ReportsPage as BrandReportsPage } from '@/features/brand-monitor/pages/ReportsPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30000, retry: 1 },
  },
});

function ProtectedRoute({ children }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter basename="/lilan-lab">
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            {/* P0 */}
            <Route path="/overview" element={<OverviewPage />} />
            <Route path="/monitor/schedule" element={<SchedulePage />} />
            <Route path="/monitor/assets" element={<AssetsPage />} />
            <Route path="/monitor/tasks" element={<TasksPage />} />
            <Route path="/monitor/audit" element={<AuditPage />} />
            <Route path="/pre-eval/value-model" element={<ValueModelPage />} />
            <Route path="/pre-eval/placements" element={<PreEvalPlacementsPage />} />
            <Route path="/pre-eval/ab-wizard" element={<ABWizardPage />} />
            <Route path="/pre-eval/budget-simulator" element={<BudgetSimulatorPage />} />
            <Route path="/post-eval/exposure" element={<ExposurePage />} />
            <Route path="/post-eval/attribution" element={<AttributionPage />} />
            <Route path="/post-eval/competitors" element={<CompetitorsPage />} />
            <Route path="/post-eval/export" element={<ExportCenterPage />} />
            <Route path="/integrations/providers" element={<ProvidersPage />} />
            <Route path="/integrations/keys" element={<KeysPage />} />
            <Route path="/integrations/sync-jobs" element={<SyncJobsPage />} />
            <Route path="/integrations/mappings" element={<MappingsPage />} />
            <Route path="/integrations/security" element={<SecurityPage />} />
            <Route path="/reports/templates" element={<ReportsPage />} />
            <Route path="/reports/editor" element={<ReportEditorPage />} />
            <Route path="/reports/dashboard-library" element={<DashboardLibraryPage />} />
            <Route path="/reports/analysis-pipeline" element={<AnalysisPipelinePage />} />

            {/* P1 */}
            <Route path="/impact/kpi" element={<KpiPage />} />
            <Route path="/impact/causal" element={<CausalPage />} />
            <Route path="/impact/brand-lift" element={<BrandLiftPage />} />
            <Route path="/impact/anomalies" element={<AnomaliesPage />} />
            <Route path="/opinion/channels" element={<ChannelsPage />} />
            <Route path="/opinion/sentiment" element={<SentimentPage />} />
            <Route path="/opinion/topics" element={<TopicsPage />} />
            <Route path="/opinion/spread" element={<SpreadPage />} />
            <Route path="/opinion/crisis" element={<CrisisPage />} />
            <Route path="/data-topology/flow" element={<FlowPage />} />
            <Route path="/data-topology/ingestion" element={<IngestionPage />} />
            <Route path="/data-topology/models" element={<ModelsPage />} />
            <Route path="/data-topology/access-audit" element={<AccessAuditPage />} />
            <Route path="/compliance/retention" element={<RetentionPage />} />
            <Route path="/compliance/consents" element={<ConsentsPage />} />
            <Route path="/compliance/rights-requests" element={<RightsRequestsPage />} />
            <Route path="/compliance/automation-disclosures" element={<AutomationDisclosuresPage />} />
            <Route path="/compliance/audit" element={<ComplianceAuditPage />} />
            <Route path="/ops/sla" element={<SlaPage />} />
            <Route path="/ops/alerts" element={<AlertsPage />} />
            <Route path="/ops/frontend-logs" element={<FrontendLogsPage />} />
            <Route path="/ops/backup-restore" element={<BackupRestorePage />} />
            <Route path="/ops/status" element={<StatusPage />} />

            {/* P1 — 品牌视觉监测 */}
            <Route path="/brand-monitor/dashboard" element={<BrandDashboardPage />} />
            <Route path="/brand-monitor/violations" element={<BrandViolationsPage />} />
            <Route path="/brand-monitor/alerts" element={<BrandAlertsPage />} />
            <Route path="/brand-monitor/rectifications" element={<BrandRectificationsPage />} />
            <Route path="/brand-monitor/brands" element={<BrandAssetsPage />} />
            <Route path="/brand-monitor/tasks" element={<BrandTasksPage />} />
            <Route path="/brand-monitor/reports" element={<BrandReportsPage />} />

            {/* Default redirect */}
            <Route index element={<Navigate to="/overview" replace />} />
            <Route path="*" element={<Navigate to="/overview" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
