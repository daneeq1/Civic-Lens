import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'config/theme/app_theme.dart';
import 'config/routes/app_routes.dart';
import 'core/providers/auth_provider.dart';
import 'core/providers/issue_provider.dart';

/// Main application widget
class CivicLensApp extends StatelessWidget {
  const CivicLensApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => AuthProvider()),
        ChangeNotifierProvider(create: (_) => IssueProvider()),
      ],
      child: MaterialApp(
        title: 'CivicLens',
        debugShowCheckedModeBanner: false,
        
        // Theme configuration
        theme: AppTheme.lightTheme,
        darkTheme: AppTheme.darkTheme,
        themeMode: ThemeMode.light,
        
        // Routing
        initialRoute: Routes.splash,
        onGenerateRoute: AppRouter.generateRoute,
        
        // Localization (can be expanded later)
        locale: const Locale('en', 'GH'),
        
        // Builder for global configurations
        builder: (context, child) {
          return MediaQuery(
            // Ensure text scale doesn't exceed bounds for accessibility
            data: MediaQuery.of(context).copyWith(
              textScaler: TextScaler.linear(
                MediaQuery.of(context).textScaler.scale(1.0).clamp(0.8, 1.2),
              ),
            ),
            child: child!,
          );
        },
      ),
    );
  }
}
