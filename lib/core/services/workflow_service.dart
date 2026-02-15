import 'package:flutter/foundation.dart';

/// Workflow status types
enum WorkflowStatus {
  pending,
  routed,
  assigned,
  inProgress,
  awaitingApproval,
  approved,
  rejected,
  completed,
}

/// Department types for issue routing
enum Department {
  roadsAndHighways('Roads & Highways', 'roads'),
  sanitation('Sanitation', 'sanitation'),
  utilities('Utilities', 'utilities'),
  publicSafety('Public Safety', 'safety'),
  healthServices('Health Services', 'healthcare'),
  education('Education', 'education'),
  environment('Environmental Protection', 'environment'),
  waterResources('Water Resources', 'water'),
  socialWelfare('Social Welfare', 'welfare'),
  generalAdmin('General Administration', 'general');

  final String displayName;
  final String code;

  const Department(this.displayName, this.code);
}

/// Priority levels for issues
enum IssuePriority {
  low(1, 'Low', 72), // 72 hours response time
  medium(2, 'Medium', 48),
  high(3, 'High', 24),
  critical(4, 'Critical', 4);

  final int level;
  final String name;
  final int responseTimeHours;

  const IssuePriority(this.level, this.name, this.responseTimeHours);
}

/// Workflow item representing a routed issue
class WorkflowItem {
  final String id;
  final String issueId;
  final String issueTitle;
  final String category;
  final Department department;
  final IssuePriority priority;
  final WorkflowStatus status;
  final String? assignedTo;
  final String? assignedToName;
  final DateTime createdAt;
  final DateTime? assignedAt;
  final DateTime? completedAt;
  final DateTime dueDate;
  final List<WorkflowAction> actions;
  final String? notes;

  WorkflowItem({
    required this.id,
    required this.issueId,
    required this.issueTitle,
    required this.category,
    required this.department,
    required this.priority,
    required this.status,
    this.assignedTo,
    this.assignedToName,
    required this.createdAt,
    this.assignedAt,
    this.completedAt,
    required this.dueDate,
    this.actions = const [],
    this.notes,
  });

  bool get isOverdue => DateTime.now().isAfter(dueDate) && status != WorkflowStatus.completed;
  
  Duration get timeRemaining => dueDate.difference(DateTime.now());
}

/// Action taken on a workflow item
class WorkflowAction {
  final String id;
  final String actionType;
  final String performedBy;
  final String performedByName;
  final DateTime performedAt;
  final String? notes;
  final Map<String, dynamic>? metadata;

  WorkflowAction({
    required this.id,
    required this.actionType,
    required this.performedBy,
    required this.performedByName,
    required this.performedAt,
    this.notes,
    this.metadata,
  });
}

/// Routing rule for automatic issue assignment
class RoutingRule {
  final String id;
  final String name;
  final String category;
  final List<String> keywords;
  final Department targetDepartment;
  final IssuePriority defaultPriority;
  final bool isActive;

  RoutingRule({
    required this.id,
    required this.name,
    required this.category,
    required this.keywords,
    required this.targetDepartment,
    required this.defaultPriority,
    this.isActive = true,
  });
}

/// Service for workflow automation and issue routing
class WorkflowService {
  final List<RoutingRule> _routingRules = [];
  final List<WorkflowItem> _workflowItems = [];
  bool _isInitialized = false;

  /// Initialize workflow service with routing rules
  Future<void> initialize() async {
    _loadDefaultRoutingRules();
    _isInitialized = true;
    debugPrint('WorkflowService initialized with ${_routingRules.length} routing rules');
  }

  /// Load default routing rules
  void _loadDefaultRoutingRules() {
    _routingRules.addAll([
      RoutingRule(
        id: 'rule_roads',
        name: 'Road Issues',
        category: 'Roads',
        keywords: ['pothole', 'road', 'street', 'highway', 'pavement', 'traffic light', 'bridge'],
        targetDepartment: Department.roadsAndHighways,
        defaultPriority: IssuePriority.medium,
      ),
      RoutingRule(
        id: 'rule_sanitation',
        name: 'Sanitation Issues',
        category: 'Sanitation',
        keywords: ['garbage', 'waste', 'trash', 'refuse', 'dump', 'smell', 'sewage', 'drain', 'gutter'],
        targetDepartment: Department.sanitation,
        defaultPriority: IssuePriority.medium,
      ),
      RoutingRule(
        id: 'rule_utilities',
        name: 'Utility Issues',
        category: 'Utilities',
        keywords: ['electricity', 'power', 'water', 'blackout', 'outage', 'pipe', 'meter'],
        targetDepartment: Department.utilities,
        defaultPriority: IssuePriority.high,
      ),
      RoutingRule(
        id: 'rule_safety',
        name: 'Safety Issues',
        category: 'Safety',
        keywords: ['crime', 'security', 'theft', 'accident', 'dangerous', 'emergency', 'fire'],
        targetDepartment: Department.publicSafety,
        defaultPriority: IssuePriority.critical,
      ),
      RoutingRule(
        id: 'rule_health',
        name: 'Health Issues',
        category: 'Healthcare',
        keywords: ['hospital', 'clinic', 'health', 'medical', 'disease', 'outbreak', 'ambulance'],
        targetDepartment: Department.healthServices,
        defaultPriority: IssuePriority.high,
      ),
      RoutingRule(
        id: 'rule_education',
        name: 'Education Issues',
        category: 'Education',
        keywords: ['school', 'education', 'teacher', 'classroom', 'student', 'university'],
        targetDepartment: Department.education,
        defaultPriority: IssuePriority.medium,
      ),
      RoutingRule(
        id: 'rule_environment',
        name: 'Environmental Issues',
        category: 'Environment',
        keywords: ['pollution', 'tree', 'green', 'park', 'flooding', 'erosion', 'bush fire'],
        targetDepartment: Department.environment,
        defaultPriority: IssuePriority.medium,
      ),
    ]);
  }

  /// Auto-route an issue to the appropriate department
  Future<WorkflowItem> routeIssue({
    required String issueId,
    required String title,
    required String description,
    required String category,
    String? location,
  }) async {
    if (!_isInitialized) {
      throw Exception('WorkflowService not initialized');
    }

    // Find matching routing rule
    final department = _determineDepartment(category, title, description);
    final priority = _determinePriority(category, title, description);

    final dueDate = DateTime.now().add(Duration(hours: priority.responseTimeHours));

    final workflowItem = WorkflowItem(
      id: 'wf_${DateTime.now().millisecondsSinceEpoch}',
      issueId: issueId,
      issueTitle: title,
      category: category,
      department: department,
      priority: priority,
      status: WorkflowStatus.routed,
      createdAt: DateTime.now(),
      dueDate: dueDate,
      actions: [
        WorkflowAction(
          id: 'action_${DateTime.now().millisecondsSinceEpoch}',
          actionType: 'auto_routed',
          performedBy: 'system',
          performedByName: 'CivicLens System',
          performedAt: DateTime.now(),
          notes: 'Automatically routed to ${department.displayName}',
        ),
      ],
    );

    _workflowItems.add(workflowItem);
    
    debugPrint('Issue $issueId routed to ${department.displayName} with priority ${priority.name}');
    
    return workflowItem;
  }

  /// Determine the appropriate department based on issue content
  Department _determineDepartment(String category, String title, String description) {
    final content = '$title $description'.toLowerCase();

    // Find matching rule based on category first
    for (final rule in _routingRules) {
      if (rule.category.toLowerCase() == category.toLowerCase()) {
        return rule.targetDepartment;
      }
    }

    // Fall back to keyword matching
    for (final rule in _routingRules) {
      for (final keyword in rule.keywords) {
        if (content.contains(keyword.toLowerCase())) {
          return rule.targetDepartment;
        }
      }
    }

    // Default department
    return Department.generalAdmin;
  }

  /// Determine priority based on issue content and keywords
  IssuePriority _determinePriority(String category, String title, String description) {
    final content = '$title $description'.toLowerCase();

    // Critical keywords
    final criticalKeywords = ['emergency', 'danger', 'urgent', 'life threatening', 'fire', 'accident', 'collapse'];
    for (final keyword in criticalKeywords) {
      if (content.contains(keyword)) {
        return IssuePriority.critical;
      }
    }

    // High priority keywords
    final highKeywords = ['severe', 'serious', 'immediate', 'blocked', 'flooding', 'outbreak'];
    for (final keyword in highKeywords) {
      if (content.contains(keyword)) {
        return IssuePriority.high;
      }
    }

    // Find default priority from matching rule
    for (final rule in _routingRules) {
      if (rule.category.toLowerCase() == category.toLowerCase()) {
        return rule.defaultPriority;
      }
    }

    return IssuePriority.medium;
  }

  /// Assign issue to a specific officer
  Future<WorkflowItem> assignIssue({
    required String workflowId,
    required String officerId,
    required String officerName,
    String? notes,
  }) async {
    final index = _workflowItems.indexWhere((w) => w.id == workflowId);
    if (index == -1) {
      throw Exception('Workflow item not found');
    }

    final item = _workflowItems[index];
    final updatedItem = WorkflowItem(
      id: item.id,
      issueId: item.issueId,
      issueTitle: item.issueTitle,
      category: item.category,
      department: item.department,
      priority: item.priority,
      status: WorkflowStatus.assigned,
      assignedTo: officerId,
      assignedToName: officerName,
      createdAt: item.createdAt,
      assignedAt: DateTime.now(),
      dueDate: item.dueDate,
      actions: [
        ...item.actions,
        WorkflowAction(
          id: 'action_${DateTime.now().millisecondsSinceEpoch}',
          actionType: 'assigned',
          performedBy: officerId,
          performedByName: officerName,
          performedAt: DateTime.now(),
          notes: notes ?? 'Issue assigned for resolution',
        ),
      ],
      notes: notes,
    );

    _workflowItems[index] = updatedItem;
    return updatedItem;
  }

  /// Update workflow status
  Future<WorkflowItem> updateStatus({
    required String workflowId,
    required WorkflowStatus newStatus,
    required String updatedBy,
    required String updatedByName,
    String? notes,
  }) async {
    final index = _workflowItems.indexWhere((w) => w.id == workflowId);
    if (index == -1) {
      throw Exception('Workflow item not found');
    }

    final item = _workflowItems[index];
    final updatedItem = WorkflowItem(
      id: item.id,
      issueId: item.issueId,
      issueTitle: item.issueTitle,
      category: item.category,
      department: item.department,
      priority: item.priority,
      status: newStatus,
      assignedTo: item.assignedTo,
      assignedToName: item.assignedToName,
      createdAt: item.createdAt,
      assignedAt: item.assignedAt,
      completedAt: newStatus == WorkflowStatus.completed ? DateTime.now() : null,
      dueDate: item.dueDate,
      actions: [
        ...item.actions,
        WorkflowAction(
          id: 'action_${DateTime.now().millisecondsSinceEpoch}',
          actionType: 'status_changed',
          performedBy: updatedBy,
          performedByName: updatedByName,
          performedAt: DateTime.now(),
          notes: notes ?? 'Status changed to ${newStatus.name}',
          metadata: {'previousStatus': item.status.name, 'newStatus': newStatus.name},
        ),
      ],
      notes: notes,
    );

    _workflowItems[index] = updatedItem;
    return updatedItem;
  }

  /// Get workflow items by department
  List<WorkflowItem> getByDepartment(Department department) {
    return _workflowItems.where((w) => w.department == department).toList();
  }

  /// Get workflow items by status
  List<WorkflowItem> getByStatus(WorkflowStatus status) {
    return _workflowItems.where((w) => w.status == status).toList();
  }

  /// Get overdue workflow items
  List<WorkflowItem> getOverdueItems() {
    return _workflowItems.where((w) => w.isOverdue).toList();
  }

  /// Get workflow item by issue ID
  WorkflowItem? getByIssueId(String issueId) {
    try {
      return _workflowItems.firstWhere((w) => w.issueId == issueId);
    } catch (_) {
      return null;
    }
  }

  /// Get workflow statistics
  Map<String, dynamic> getStatistics() {
    final total = _workflowItems.length;
    final pending = _workflowItems.where((w) => w.status == WorkflowStatus.pending).length;
    final inProgress = _workflowItems.where((w) => w.status == WorkflowStatus.inProgress).length;
    final completed = _workflowItems.where((w) => w.status == WorkflowStatus.completed).length;
    final overdue = _workflowItems.where((w) => w.isOverdue).length;

    // By department
    final byDepartment = <String, int>{};
    for (final dept in Department.values) {
      byDepartment[dept.displayName] = _workflowItems.where((w) => w.department == dept).length;
    }

    // By priority
    final byPriority = <String, int>{};
    for (final priority in IssuePriority.values) {
      byPriority[priority.name] = _workflowItems.where((w) => w.priority == priority).length;
    }

    return {
      'total': total,
      'pending': pending,
      'inProgress': inProgress,
      'completed': completed,
      'overdue': overdue,
      'byDepartment': byDepartment,
      'byPriority': byPriority,
      'completionRate': total > 0 ? (completed / total * 100).toStringAsFixed(1) : '0',
    };
  }

  /// Calculate average resolution time
  Duration calculateAverageResolutionTime() {
    final completedItems = _workflowItems.where((w) => 
      w.status == WorkflowStatus.completed && w.completedAt != null
    ).toList();

    if (completedItems.isEmpty) {
      return Duration.zero;
    }

    final totalDuration = completedItems.fold<Duration>(
      Duration.zero,
      (sum, item) => sum + item.completedAt!.difference(item.createdAt),
    );

    return Duration(
      milliseconds: totalDuration.inMilliseconds ~/ completedItems.length,
    );
  }
}
