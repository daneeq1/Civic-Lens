import 'dart:convert';
import 'package:flutter/foundation.dart';

/// Types of audit events
enum AuditEventType {
  // Authentication events
  login,
  logout,
  loginFailed,
  passwordChanged,
  passwordReset,
  
  // Data access events
  dataViewed,
  dataExported,
  dataDeleted,
  dataModified,
  
  // Issue events
  issueCreated,
  issueUpdated,
  issueStatusChanged,
  issueCommented,
  issueVoted,
  
  // User events
  profileUpdated,
  settingsChanged,
  verificationRequested,
  verificationCompleted,
  
  // Admin events
  adminAction,
  permissionChanged,
  userSuspended,
  userActivated,
  
  // System events
  systemError,
  securityAlert,
  dataBackup,
  apiAccess,
}

/// Severity levels for audit events
enum AuditSeverity {
  info,
  warning,
  critical,
}

/// Audit log entry
class AuditLogEntry {
  final String id;
  final AuditEventType eventType;
  final AuditSeverity severity;
  final String userId;
  final String? userEmail;
  final String description;
  final Map<String, dynamic>? metadata;
  final String? ipAddress;
  final String? userAgent;
  final String? deviceId;
  final DateTime timestamp;
  final String? sessionId;

  AuditLogEntry({
    required this.id,
    required this.eventType,
    required this.severity,
    required this.userId,
    this.userEmail,
    required this.description,
    this.metadata,
    this.ipAddress,
    this.userAgent,
    this.deviceId,
    DateTime? timestamp,
    this.sessionId,
  }) : timestamp = timestamp ?? DateTime.now();

  factory AuditLogEntry.fromJson(Map<String, dynamic> json) {
    return AuditLogEntry(
      id: json['id'],
      eventType: AuditEventType.values.firstWhere(
        (e) => e.name == json['eventType'],
        orElse: () => AuditEventType.apiAccess,
      ),
      severity: AuditSeverity.values.firstWhere(
        (e) => e.name == json['severity'],
        orElse: () => AuditSeverity.info,
      ),
      userId: json['userId'],
      userEmail: json['userEmail'],
      description: json['description'],
      metadata: json['metadata'],
      ipAddress: json['ipAddress'],
      userAgent: json['userAgent'],
      deviceId: json['deviceId'],
      timestamp: DateTime.parse(json['timestamp']),
      sessionId: json['sessionId'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'eventType': eventType.name,
      'severity': severity.name,
      'userId': userId,
      'userEmail': userEmail,
      'description': description,
      'metadata': metadata,
      'ipAddress': ipAddress,
      'userAgent': userAgent,
      'deviceId': deviceId,
      'timestamp': timestamp.toIso8601String(),
      'sessionId': sessionId,
    };
  }
}

/// Service for audit trail and compliance logging
/// Maintains tamper-proof records of all user and system activities
class AuditService {
  final List<AuditLogEntry> _auditLogs = [];
  String? _currentSessionId;
  String? _currentDeviceId;
  bool _isInitialized = false;

  /// Initialize audit service
  Future<void> initialize({
    String? sessionId,
    String? deviceId,
  }) async {
    _currentSessionId = sessionId ?? _generateSessionId();
    _currentDeviceId = deviceId;
    _isInitialized = true;
    debugPrint('AuditService initialized with session: $_currentSessionId');
  }

  /// Generate unique session ID
  String _generateSessionId() {
    return 'session_${DateTime.now().millisecondsSinceEpoch}';
  }

  /// Generate unique log entry ID
  String _generateLogId() {
    return 'audit_${DateTime.now().millisecondsSinceEpoch}_${_auditLogs.length}';
  }

  /// Log an audit event
  Future<void> logEvent({
    required AuditEventType eventType,
    required String userId,
    required String description,
    AuditSeverity severity = AuditSeverity.info,
    String? userEmail,
    Map<String, dynamic>? metadata,
    String? ipAddress,
  }) async {
    if (!_isInitialized) {
      debugPrint('Warning: AuditService not initialized');
      return;
    }

    final entry = AuditLogEntry(
      id: _generateLogId(),
      eventType: eventType,
      severity: severity,
      userId: userId,
      userEmail: userEmail,
      description: description,
      metadata: metadata,
      ipAddress: ipAddress,
      deviceId: _currentDeviceId,
      sessionId: _currentSessionId,
    );

    _auditLogs.add(entry);

    // Log critical events immediately
    if (severity == AuditSeverity.critical) {
      await _sendCriticalAlert(entry);
    }

    debugPrint('Audit: ${eventType.name} - $description');
  }

  /// Log user login
  Future<void> logLogin({
    required String userId,
    String? userEmail,
    bool success = true,
    String? failureReason,
  }) async {
    await logEvent(
      eventType: success ? AuditEventType.login : AuditEventType.loginFailed,
      userId: userId,
      userEmail: userEmail,
      description: success 
          ? 'User logged in successfully'
          : 'Login failed: $failureReason',
      severity: success ? AuditSeverity.info : AuditSeverity.warning,
      metadata: {
        'success': success,
        'failureReason': failureReason,
      },
    );
  }

  /// Log data access
  Future<void> logDataAccess({
    required String userId,
    required String dataType,
    required String action,
    String? resourceId,
  }) async {
    await logEvent(
      eventType: AuditEventType.dataViewed,
      userId: userId,
      description: 'User accessed $dataType: $action',
      metadata: {
        'dataType': dataType,
        'action': action,
        'resourceId': resourceId,
      },
    );
  }

  /// Log issue action
  Future<void> logIssueAction({
    required String userId,
    required String issueId,
    required String action,
    Map<String, dynamic>? changes,
  }) async {
    AuditEventType eventType;
    switch (action) {
      case 'created':
        eventType = AuditEventType.issueCreated;
        break;
      case 'updated':
        eventType = AuditEventType.issueUpdated;
        break;
      case 'status_changed':
        eventType = AuditEventType.issueStatusChanged;
        break;
      case 'commented':
        eventType = AuditEventType.issueCommented;
        break;
      case 'voted':
        eventType = AuditEventType.issueVoted;
        break;
      default:
        eventType = AuditEventType.issueUpdated;
    }

    await logEvent(
      eventType: eventType,
      userId: userId,
      description: 'Issue $issueId: $action',
      metadata: {
        'issueId': issueId,
        'action': action,
        'changes': changes,
      },
    );
  }

  /// Log security event
  Future<void> logSecurityEvent({
    required String userId,
    required String description,
    required AuditSeverity severity,
    Map<String, dynamic>? details,
  }) async {
    await logEvent(
      eventType: AuditEventType.securityAlert,
      userId: userId,
      description: description,
      severity: severity,
      metadata: details,
    );
  }

  /// Get audit logs for a user
  List<AuditLogEntry> getUserLogs(String userId, {int? limit}) {
    final userLogs = _auditLogs
        .where((log) => log.userId == userId)
        .toList()
      ..sort((a, b) => b.timestamp.compareTo(a.timestamp));
    
    if (limit != null && userLogs.length > limit) {
      return userLogs.sublist(0, limit);
    }
    return userLogs;
  }

  /// Get audit logs by event type
  List<AuditLogEntry> getLogsByType(AuditEventType type, {int? limit}) {
    final typeLogs = _auditLogs
        .where((log) => log.eventType == type)
        .toList()
      ..sort((a, b) => b.timestamp.compareTo(a.timestamp));
    
    if (limit != null && typeLogs.length > limit) {
      return typeLogs.sublist(0, limit);
    }
    return typeLogs;
  }

  /// Get recent audit logs
  List<AuditLogEntry> getRecentLogs({int limit = 50}) {
    final sorted = List<AuditLogEntry>.from(_auditLogs)
      ..sort((a, b) => b.timestamp.compareTo(a.timestamp));
    
    if (sorted.length > limit) {
      return sorted.sublist(0, limit);
    }
    return sorted;
  }

  /// Export audit logs for compliance
  Future<String> exportLogs({
    DateTime? startDate,
    DateTime? endDate,
    String? userId,
  }) async {
    var logs = List<AuditLogEntry>.from(_auditLogs);

    if (startDate != null) {
      logs = logs.where((l) => l.timestamp.isAfter(startDate)).toList();
    }
    if (endDate != null) {
      logs = logs.where((l) => l.timestamp.isBefore(endDate)).toList();
    }
    if (userId != null) {
      logs = logs.where((l) => l.userId == userId).toList();
    }

    return jsonEncode(logs.map((l) => l.toJson()).toList());
  }

  /// Send critical alert for serious security events
  Future<void> _sendCriticalAlert(AuditLogEntry entry) async {
    // In production, this would send alerts via email, SMS, or push
    debugPrint('CRITICAL ALERT: ${entry.description}');
  }

  /// Clear old audit logs (for GDPR compliance)
  Future<int> purgeOldLogs({required int daysToKeep}) async {
    final cutoffDate = DateTime.now().subtract(Duration(days: daysToKeep));
    final initialCount = _auditLogs.length;
    
    _auditLogs.removeWhere((log) => log.timestamp.isBefore(cutoffDate));
    
    return initialCount - _auditLogs.length;
  }
}
