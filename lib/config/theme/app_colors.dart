import 'package:flutter/material.dart';

/// Color palette for CivicLens app
/// Designed to be accessible and color-blind friendly
class AppColors {
  AppColors._();

  // Primary Colors - Government Blue (Trust & Authority)
  static const Color primary = Color(0xFF1565C0);
  static const Color primaryLight = Color(0xFF5E92F3);
  static const Color primaryDark = Color(0xFF003C8F);

  // Secondary Colors - Civic Green (Action & Progress)
  static const Color secondary = Color(0xFF2E7D32);
  static const Color secondaryLight = Color(0xFF60AD5E);
  static const Color secondaryDark = Color(0xFF005005);

  // Accent Colors
  static const Color accent = Color(0xFFFF6F00);
  static const Color accentLight = Color(0xFFFFA040);
  static const Color accentDark = Color(0xFFC43E00);

  // Status Colors (Color-blind friendly)
  static const Color statusSubmitted = Color(0xFF9E9E9E);      // Gray
  static const Color statusAcknowledged = Color(0xFF2196F3);   // Blue
  static const Color statusInProgress = Color(0xFFFF9800);     // Orange
  static const Color statusResolved = Color(0xFF4CAF50);       // Green

  // Issue Category Colors
  static const Color categoryRoads = Color(0xFF795548);        // Brown
  static const Color categorySanitation = Color(0xFF009688);   // Teal
  static const Color categoryUtilities = Color(0xFFFFEB3B);    // Yellow
  static const Color categorySafety = Color(0xFFF44336);       // Red
  static const Color categoryOther = Color(0xFF607D8B);        // Blue Gray

  // Background Colors
  static const Color background = Color(0xFFF5F5F5);
  static const Color backgroundDark = Color(0xFF121212);
  static const Color surface = Color(0xFFFFFFFF);
  static const Color surfaceDark = Color(0xFF1E1E1E);

  // Text Colors
  static const Color textPrimary = Color(0xFF212121);
  static const Color textSecondary = Color(0xFF757575);
  static const Color textHint = Color(0xFFBDBDBD);
  static const Color textPrimaryDark = Color(0xFFE0E0E0);
  static const Color textSecondaryDark = Color(0xFF9E9E9E);

  // Input Colors
  static const Color inputBackground = Color(0xFFF5F5F5);
  static const Color inputBorder = Color(0xFFE0E0E0);

  // Chip Colors
  static const Color chipBackground = Color(0xFFE3F2FD);

  // Semantic Colors
  static const Color success = Color(0xFF4CAF50);
  static const Color warning = Color(0xFFFF9800);
  static const Color error = Color(0xFFF44336);
  static const Color info = Color(0xFF2196F3);

  // Map Colors
  static const Color mapMarkerDefault = Color(0xFF1565C0);
  static const Color mapMarkerHighlighted = Color(0xFFFF6F00);

  /// Get color for issue status
  static Color getStatusColor(String status) {
    switch (status.toLowerCase()) {
      case 'submitted':
        return statusSubmitted;
      case 'acknowledged':
        return statusAcknowledged;
      case 'in_progress':
      case 'in progress':
        return statusInProgress;
      case 'resolved':
        return statusResolved;
      default:
        return statusSubmitted;
    }
  }

  /// Get color for issue category
  static Color getCategoryColor(String category) {
    switch (category.toLowerCase()) {
      case 'roads':
        return categoryRoads;
      case 'sanitation':
        return categorySanitation;
      case 'utilities':
        return categoryUtilities;
      case 'safety':
        return categorySafety;
      default:
        return categoryOther;
    }
  }
}
