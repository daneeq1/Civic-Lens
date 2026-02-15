import 'dart:developer' as developer;
import 'package:flutter/foundation.dart';

/// A simple logger utility for CivicLens app.
/// Only logs in debug mode to avoid print statements in production.
class AppLogger {
  static void log(String message, {String? tag}) {
    if (kDebugMode) {
      developer.log(message, name: tag ?? 'CivicLens');
    }
  }

  static void error(String message, {Object? error, StackTrace? stackTrace, String? tag}) {
    if (kDebugMode) {
      developer.log(
        message,
        name: tag ?? 'CivicLens',
        error: error,
        stackTrace: stackTrace,
        level: 1000, // Error level
      );
    }
  }

  static void warning(String message, {String? tag}) {
    if (kDebugMode) {
      developer.log(
        message,
        name: tag ?? 'CivicLens',
        level: 900, // Warning level
      );
    }
  }

  static void info(String message, {String? tag}) {
    if (kDebugMode) {
      developer.log(
        message,
        name: tag ?? 'CivicLens',
        level: 800, // Info level
      );
    }
  }
}
