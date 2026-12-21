import { useEffect, type ComponentType } from 'react'
import { createBrowserRouter, Outlet, ScrollRestoration, type RouteObject } from 'react-router'
import { canViewAnalytics } from '@civiclens/shared'
import { MainLayout } from '@/layouts/MainLayout'
import { RequireRole, RequireUser, GuestOnly } from './guards'
import { NotFound, RouteError } from './RouteError'
import { hideSplash } from './splash'
import { handlesReports } from '@/features/agency/meta'
import { isStaff } from '@/hooks/access'
import { useRouteFocus } from '@/hooks/useRouteFocus'
import { useSession } from '@/hooks/useSession'

/** It is mounted once the code of the first page is there. With the session known, the launch screen can go. */
function Root() {
  const { isPending } = useSession()
  useRouteFocus()
  useEffect(() => {
    if (!isPending) hideSplash()
  }, [isPending])
  return (
    <>
      <ScrollRestoration />
      <Outlet />
    </>
  )
}

/** Each feature becomes its own file, loaded when it is first opened. */
const page = <M,>(path: string, load: () => Promise<M>, pick: (module: M) => ComponentType): RouteObject => ({
  path,
  lazy: async () => ({ Component: pick(await load()) }),
})

const guest = [
  page('welcome', () => import('@/features/auth/WelcomePage'), (m) => m.WelcomePage),
  page('login', () => import('@/features/auth/LoginPage'), (m) => m.LoginPage),
  page('register', () => import('@/features/auth/RegisterPage'), (m) => m.RegisterPage),
  page('mp-register', () => import('@/features/auth/OfficialRegisterPage'), (m) => m.MpRegisterPage),
  page('regional-minister-register', () => import('@/features/auth/OfficialRegisterPage'), (m) => m.RegionalMinisterRegisterPage),
  page('cabinet-minister-register', () => import('@/features/auth/OfficialRegisterPage'), (m) => m.CabinetMinisterRegisterPage),
  page('local-assembly-register', () => import('@/features/auth/OfficialRegisterPage'), (m) => m.LocalAssemblyRegisterPage),
  page('police-officer-register', () => import('@/features/auth/OfficialRegisterPage'), (m) => m.PoliceOfficerRegisterPage),
  page('immigration-officer-register', () => import('@/features/auth/OfficialRegisterPage'), (m) => m.ImmigrationOfficerRegisterPage),
]

const member = [
  page('/', () => import('@/features/dashboard/DashboardPage'), (m) => m.DashboardPage),
  page('issues', () => import('@/features/issues/IssuesPage'), (m) => m.IssuesPage),
  page('issues/:id', () => import('@/features/issues/IssueDetailPage'), (m) => m.IssueDetailPage),
  page('report', () => import('@/features/agency/ReportChooserPage'), (m) => m.ReportChooserPage),
  page('report/local', () => import('@/features/issues/ReportPage'), (m) => m.ReportPage),
  page('report/police', () => import('@/features/agency/AgencyReportForm'), (m) => m.PoliceReportPage),
  page('report/immigration', () => import('@/features/agency/AgencyReportForm'), (m) => m.ImmigrationReportPage),
  page('confidential-reports', () => import('@/features/agency/ReportListPages'), (m) => m.MyConfidentialReportsPage),
  page('confidential-reports/:id', () => import('@/features/agency/ConfidentialReport'), (m) => m.ConfidentialReportPage),
  page('map', () => import('@/features/issues/MapPage'), (m) => m.MapPage),
  page('community', () => import('@/features/community/CommunityPage'), (m) => m.CommunityPage),
  page('forums', () => import('@/features/community/ForumsPage'), (m) => m.ForumsPage),
  page('forums/:id', () => import('@/features/community/TopicPage'), (m) => m.TopicPage),
  page('civic', () => import('@/features/civic/CivicHubPage'), (m) => m.CivicHubPage),
  page('civic/learn/:id', () => import('@/features/civic/ModulePage'), (m) => m.ModulePage),
  page('services', () => import('@/features/services/ServicesPage'), (m) => m.ServicesPage),
  page('notifications', () => import('@/features/profile/NotificationsPage'), (m) => m.NotificationsPage),
  page('profile', () => import('@/features/profile/ProfilePage'), (m) => m.ProfilePage),
  {
    lazy: async () => ({ Component: (await import('@/features/settings/SettingsLayout')).SettingsLayout }),
    children: [
      page('settings', () => import('@/features/settings/GeneralPage'), (m) => m.GeneralPage),
      page('settings/account', () => import('@/features/settings/AccountPage'), (m) => m.AccountPage),
      page('settings/appearance', () => import('@/features/settings/AppearancePage'), (m) => m.AppearancePage),
      page('settings/notifications', () => import('@/features/settings/NotificationSettingsPage'), (m) => m.NotificationSettingsPage),
      page('settings/security', () => import('@/features/settings/SecurityPage'), (m) => m.SecurityPage),
      page('settings/about', () => import('@/features/settings/AboutPage'), (m) => m.AboutPage),
      page('privacy', () => import('@/features/settings/PrivacyPage'), (m) => m.PrivacyPage),
      page('activity', () => import('@/features/settings/ActivityPage'), (m) => m.ActivityPage),
      page('verification', () => import('@/features/settings/VerificationPage'), (m) => m.VerificationPage),
    ],
  },
  {
    element: <RequireRole allow={canViewAnalytics} />,
    children: [page('analytics', () => import('@/features/analytics/AnalyticsPage'), (m) => m.AnalyticsPage)],
  },
  {
    element: <RequireRole allow={handlesReports} />,
    children: [page('agency-reports', () => import('@/features/agency/ReportListPages'), (m) => m.AgencyQueuePage)],
  },
  {
    element: <RequireRole allow={isStaff} />,
    children: [page('admin/requests', () => import('@/features/admin/AdminRequestsPage'), (m) => m.AdminRequestsPage)],
  },
  {
    element: <RequireRole allow={(u) => u.role === 'admin'} />,
    children: [
      page('admin', () => import('@/features/admin/AdminOverviewPage'), (m) => m.AdminOverviewPage),
      page('admin/users', () => import('@/features/admin/AdminUsersPage'), (m) => m.AdminUsersPage),
      page('admin/verifications', () => import('@/features/admin/AdminVerificationsPage'), (m) => m.AdminVerificationsPage),
      page('admin/audit', () => import('@/features/admin/AdminAuditPage'), (m) => m.AdminAuditPage),
      page('admin/agency-places', () => import('@/features/agency/AgencyPlacesPage'), (m) => m.AgencyPlacesPage),
    ],
  },
]

/** Can be read with or without an account. */
const open = [
  page('open-data', () => import('@/features/openData/OpenDataPage'), (m) => m.OpenDataPage),
  page('help', () => import('@/features/info/HelpPage'), (m) => m.HelpPage),
  page('terms', () => import('@/features/info/LegalPages'), (m) => m.TermsPage),
  page('privacy-policy', () => import('@/features/info/LegalPages'), (m) => m.PrivacyPolicyPage),
]

export const routes: RouteObject[] = [
  {
    element: <Root />,
    errorElement: <RouteError />,
    // The launch screen of index.html still covers the page.
    hydrateFallbackElement: <></>,
    children: [
      { element: <GuestOnly />, children: guest },
      page('reset-password', () => import('@/features/auth/ResetPasswordPage'), (m) => m.ResetPasswordPage),
      { element: <RequireUser />, children: [page('onboarding', () => import('@/features/auth/OnboardingPage'), (m) => m.OnboardingPage)] },
      {
        element: <MainLayout />,
        // Errors inside a page leave the navigation usable.
        children: [{ errorElement: <RouteError />, children: [{ element: <RequireUser />, children: member }, ...open, { path: '*', element: <NotFound /> }] }],
      },
    ],
  },
]

export const router = createBrowserRouter(routes)
