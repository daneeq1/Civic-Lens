import 'package:flutter/material.dart';
import '../../features/auth/screens/login_screen.dart';
import '../../features/auth/screens/register_screen.dart';
import '../../features/auth/screens/mp_register_screen.dart';
import '../../features/auth/screens/regional_minister_register_screen.dart';
import '../../features/auth/screens/cabinet_minister_register_screen.dart';
import '../../features/auth/screens/local_assembly_register_screen.dart';
import '../../features/auth/screens/splash_screen.dart';
import '../../features/dashboard/screens/dashboard_screen.dart';
import '../../features/dashboard/screens/analytics_dashboard_screen.dart';
import '../../features/dashboard/screens/open_data_screen.dart';
import '../../features/dashboard/screens/service_tracking_screen.dart';
import '../../features/issues/screens/issue_detail_screen.dart';
import '../../features/issues/screens/report_issue_screen.dart';
import '../../features/issues/screens/my_issues_screen.dart';
import '../../features/community/screens/community_screen.dart';
import '../../features/community/screens/forums_screen.dart';
import '../../features/community/screens/gamification_screen.dart';
import '../../features/profile/screens/profile_screen.dart';
import '../../features/profile/screens/privacy_dashboard_screen.dart';
import '../../features/profile/screens/verification_screen.dart';
import '../../core/widgets/main_navigation.dart';

/// Route names for the application
class Routes {
  Routes._();

  // Auth Routes
  static const String splash = '/';
  static const String login = '/login';
  static const String register = '/register';
  static const String mpRegister = '/mp-register';
  static const String regionalMinisterRegister = '/regional-minister-register';
  static const String cabinetMinisterRegister = '/cabinet-minister-register';
  static const String localAssemblyRegister = '/local-assembly-register';
  static const String forgotPassword = '/forgot-password';

  // Main Routes
  static const String main = '/main';
  static const String dashboard = '/dashboard';
  static const String reportIssue = '/report-issue';
  static const String issueDetail = '/issue-detail';
  static const String myIssues = '/my-issues';
  static const String community = '/community';
  static const String profile = '/profile';
  static const String settings = '/settings';
  static const String notifications = '/notifications';

  // Map Routes
  static const String map = '/map';
  static const String issueMap = '/issue-map';

  // New Feature Routes
  static const String analytics = '/analytics';
  static const String openData = '/open-data';
  static const String serviceTracking = '/service-tracking';
  static const String forums = '/forums';
  static const String gamification = '/gamification';
  static const String privacyDashboard = '/privacy-dashboard';
  static const String verification = '/verification';
}

/// Route generator for the application
class AppRouter {
  AppRouter._();

  static Route<dynamic> generateRoute(RouteSettings settings) {
    switch (settings.name) {
      case Routes.splash:
        return _buildRoute(const SplashScreen(), settings);

      case Routes.login:
        return _buildRoute(const LoginScreen(), settings);

      case Routes.register:
        return _buildRoute(const RegisterScreen(), settings);

      case Routes.mpRegister:
        return _buildRoute(const MPRegisterScreen(), settings);

      case Routes.regionalMinisterRegister:
        return _buildRoute(const RegionalMinisterRegisterScreen(), settings);

      case Routes.cabinetMinisterRegister:
        return _buildRoute(const CabinetMinisterRegisterScreen(), settings);

      case Routes.localAssemblyRegister:
        return _buildRoute(const LocalAssemblyRegisterScreen(), settings);

      case Routes.main:
        return _buildRoute(const MainNavigation(), settings);

      case Routes.dashboard:
        return _buildRoute(const DashboardScreen(), settings);

      case Routes.reportIssue:
        return _buildRoute(const ReportIssueScreen(), settings);

      case Routes.issueDetail:
        final issueId = settings.arguments as String?;
        return _buildRoute(IssueDetailScreen(issueId: issueId ?? ''), settings);

      case Routes.analytics:
        return _buildRoute(const AnalyticsDashboardScreen(), settings);

      case Routes.openData:
        return _buildRoute(const OpenDataScreen(), settings);

      case Routes.serviceTracking:
        return _buildRoute(const ServiceTrackingScreen(), settings);

      case Routes.forums:
        return _buildRoute(const ForumsScreen(), settings);

      case Routes.gamification:
        return _buildRoute(const GamificationScreen(), settings);

      case Routes.privacyDashboard:
        return _buildRoute(const PrivacyDashboardScreen(), settings);

      case Routes.verification:
        return _buildRoute(const VerificationScreen(), settings);

      case Routes.myIssues:
        return _buildRoute(const MyIssuesScreen(), settings);

      case Routes.community:
        return _buildRoute(const CommunityScreen(), settings);

      case Routes.profile:
        return _buildRoute(const ProfileScreen(), settings);

      default:
        return _buildRoute(
          Scaffold(
            body: Center(
              child: Text('No route defined for ${settings.name}'),
            ),
          ),
          settings,
        );
    }
  }

  static MaterialPageRoute<dynamic> _buildRoute(
    Widget page,
    RouteSettings settings,
  ) {
    return MaterialPageRoute(
      builder: (_) => page,
      settings: settings,
    );
  }
}
