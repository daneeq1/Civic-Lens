import '../../models/issue_model.dart';
import '../../models/comment_model.dart';
import '../../config/constants/app_constants.dart';
import '../utils/logger.dart';

/// Service for handling issue-related operations (local/localhost mode)
class IssueService {
  // In production, this would connect to localhost API
  // For now, uses in-memory storage

  /// Create a new issue (mock)
  Future<String> createIssue(IssueModel issue) async {
    AppLogger.log('Mock create issue: ${issue.title}');
    // Would call: POST http://localhost:8000/api/issues
    return 'issue_${DateTime.now().millisecondsSinceEpoch}';
  }

  /// Get issue by ID (mock)
  Future<IssueModel?> getIssue(String issueId) async {
    AppLogger.log('Mock get issue: $issueId');
    // Would call: GET http://localhost:8000/api/issues/$issueId
    return null;
  }

  /// Update issue (mock)
  Future<void> updateIssue(String issueId, Map<String, dynamic> updates) async {
    AppLogger.log('Mock update issue: $issueId');
    // Would call: PUT http://localhost:8000/api/issues/$issueId
  }

  /// Delete issue (mock)
  Future<void> deleteIssue(String issueId) async {
    AppLogger.log('Mock delete issue: $issueId');
    // Would call: DELETE http://localhost:8000/api/issues/$issueId
  }

  /// Get all issues with optional filters (mock)
  Stream<List<IssueModel>> getIssues({
    String? category,
    String? status,
    String? district,
    int limit = AppConstants.defaultPageSize,
  }) {
    // Would call: GET http://localhost:8000/api/issues?category=$category&status=$status&district=$district
    return Stream.value([]);
  }

  /// Get issues by reporter (mock)
  Stream<List<IssueModel>> getIssuesByReporter(String reporterId) {
    // Would call: GET http://localhost:8000/api/issues?reporterId=$reporterId
    return Stream.value([]);
  }

  /// Get trending issues - most upvoted (mock)
  Stream<List<IssueModel>> getTrendingIssues({int limit = 10}) {
    // Would call: GET http://localhost:8000/api/issues/trending?limit=$limit
    return Stream.value([]);
  }

  /// Get recent issues (mock)
  Stream<List<IssueModel>> getRecentIssues({int limit = 10}) {
    // Would call: GET http://localhost:8000/api/issues/recent?limit=$limit
    return Stream.value([]);
  }

  /// Get issues near a location (mock)
  Future<List<IssueModel>> getIssuesNearLocation({
    required double latitude,
    required double longitude,
    double radiusKm = 5.0,
  }) async {
    // Would call: GET http://localhost:8000/api/issues/nearby?lat=$latitude&lng=$longitude&radius=$radiusKm
    return [];
  }

  /// Upvote an issue (mock)
  Future<void> upvoteIssue(String issueId, String userId) async {
    AppLogger.log('Mock upvote issue: $issueId by $userId');
    // Would call: POST http://localhost:8000/api/issues/$issueId/upvote
  }

  /// Check if user has upvoted an issue (mock)
  Future<bool> hasUpvoted(String issueId, String userId) async {
    // Would call: GET http://localhost:8000/api/issues/$issueId/upvoted?userId=$userId
    return false;
  }

  /// Update issue status (mock)
  Future<void> updateIssueStatus(
    String issueId,
    String newStatus, {
    String? resolutionNotes,
    String? assignedTo,
    String? assignedDepartment,
  }) async {
    AppLogger.log('Mock update issue status: $issueId -> $newStatus');
    // Would call: PATCH http://localhost:8000/api/issues/$issueId/status
  }

  /// Add comment to issue (mock)
  Future<String> addComment(CommentModel comment) async {
    AppLogger.log('Mock add comment to issue: ${comment.issueId}');
    // Would call: POST http://localhost:8000/api/issues/${comment.issueId}/comments
    return 'comment_${DateTime.now().millisecondsSinceEpoch}';
  }

  /// Get comments for an issue (mock)
  Stream<List<CommentModel>> getComments(String issueId) {
    // Would call: GET http://localhost:8000/api/issues/$issueId/comments
    return Stream.value([]);
  }

  /// Get issue statistics (mock)
  Future<Map<String, dynamic>> getIssueStats() async {
    // Would call: GET http://localhost:8000/api/issues/stats
    return {
      'total': 6,
      'resolved': 1,
      'inProgress': 2,
      'submitted': 3,
      'resolutionRate': '16.7',
      'categories': {
        'Roads': 1,
        'Sanitation': 1,
        'Utilities': 2,
        'Safety': 2,
      },
    };
  }
}
